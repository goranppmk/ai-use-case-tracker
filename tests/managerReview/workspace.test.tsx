import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from '../../src/App'
import type { ReviewAccess } from '../../src/auth/state'
import type { Case } from '../../src/useCases/model'

const auth = vi.hoisted(() => ({
  current: vi.fn(), tag: vi.fn(), profile: vi.fn(), cases: vi.fn(), reviews: vi.fn(), subscribe: vi.fn(),
}))
vi.mock('../../src/auth/client', () => ({
  client: async () => auth, unavailable: 'Unavailable', configurationError: new Error(),
}))
const api = {
  load: vi.fn<ReviewAccess['api']['load']>(),
  detail: vi.fn<ReviewAccess['api']['detail']>(),
  write: vi.fn<ReviewAccess['api']['write']>(),
}
const session = { user: { id: crypto.randomUUID() }, access_token: 'first', expires_at: Date.now()/1000 + 600 }
const dept = { id: crypto.randomUUID(), name: 'Quality' }
const other = { id: crypto.randomUUID(), name: 'Finance' }
const original: Case = {
  id: crypto.randomUUID(), user_id: crypto.randomUUID(), title: '<b>Report</b>',
  problem: 'First\nSecond', ai_tool: 'Other', created_at: '2026-12-16T01:02:03Z',
  department_id: dept.id, hours_saved_per_week: '3.123456789123456789', status: 'Idea', manager_comment: null,
}
let row: Case
let change: () => void
const data = () => ({
  rows: [row], authors: new Map([[row.user_id, 'Sample Author']]), departments: [dept, other],
})
const click = (name: string) => fireEvent.click(screen.getByText(name))
const fill = (name: string, value: string) => fireEvent.change(screen.getByLabelText(name), { target: { value } })
const find = (name: string | RegExp) => screen.findByText(name)
function visibility(hidden: boolean) {
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(hidden)
  act(() => document.dispatchEvent(new Event('visibilitychange')))
}
async function edit() {
  await find('Review')
  click('Review')
  await find('Save review')
}
async function save() {
  await edit()
  fill('Review status', 'Testing')
  click('Save review')
}
beforeEach(() => {
  history.replaceState(null, '', '/manager')
  row = { ...original }
  auth.current.mockResolvedValue(session)
  auth.profile.mockResolvedValue('manager')
  auth.tag.mockResolvedValue('session')
  auth.subscribe.mockImplementation(callback => { change = callback; return () => {} })
  auth.reviews.mockReturnValue(api)
  api.load.mockImplementation(async () => data())
  api.detail.mockImplementation(async () => row)
  api.write.mockImplementation(async (_, pending) => {
    row = { ...row, ...pending.patch }
    pending.state = 'confirmed'
  })
})
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.resetAllMocks() })

it('denies an employee before creating manager access or reading cases', async () => {
  auth.profile.mockResolvedValue('employee')
  render(<App />)
  await find('Access denied')
  expect(auth.reviews).not.toHaveBeenCalled()
  expect(api.load).not.toHaveBeenCalled()
})
it('rechecks the live role when a successful personal-only page arrives', async () => {
  api.load.mockImplementationOnce(async () => {
    auth.profile.mockResolvedValue('employee')
    await auth.reviews.mock.calls[0][2]()
    return data()
  })
  render(<App />)
  await find('Access denied')
  expect(screen.queryByText('Sample Author')).toBeNull()
})
it('keeps exact text inert and restores focus on cancel', async () => {
  render(<App />)
  await edit()
  expect(screen.getByText(original.hours_saved_per_week)).toBeTruthy()
  expect(screen.getByText(original.title)).toBeTruthy()
  expect(document.querySelector('article b')).toBeNull()
  fill('Manager comment (optional)', 'Draft')
  click('Cancel')
  expect(document.activeElement).toBe(screen.getByText('Review'))
  expect(api.write).not.toHaveBeenCalled()
})
it('refreshes the selected case, preserves intersection filters and announces removal', async () => {
  render(<App />)
  await find('Review')
  fill('Department', other.id)
  await find('No matching use cases.')
  fill('Department', dept.id)
  fill('Status', 'Idea')
  row = { ...row, manager_comment: 'Existing' }
  await edit()
  expect(screen.getByDisplayValue('Existing')).toBeTruthy()
  fill('Review status', 'Testing')
  fill('Manager comment (optional)', '  ')
  click('Save review')
  await find(/no longer matches/)
  expect(api.write.mock.calls[0][1].patch).toEqual({ status: 'Testing', manager_comment: null })
  expect(document.activeElement).toBe(screen.getByLabelText('Department'))
  fill('Status', 'Testing')
  await find('No manager comment')
  expect(screen.getByDisplayValue(dept.name)).toBeTruthy()
})
it('does not substitute a department removed during reload', async () => {
  render(<App />)
  await find('Review')
  fill('Department', other.id)
  api.load.mockResolvedValueOnce({ ...data(), departments: [dept] })
  click('Refresh')
  await find(/Filter unavailable/)
  expect(screen.queryByText('Review')).toBeNull()
  fill('Department', '')
  await find('Review')
})
it('requires reopening the current review after an atomic conflict', async () => {
  api.write.mockImplementationOnce(async (_, pending) => {
    row = { ...row, status: 'Rejected', manager_comment: 'Concurrent' }
    pending.state = 'zero'
  })
  render(<App />)
  await find('Review')
  fill('Status', 'Idea')
  await save()
  await find(/Review not saved/)
  await find(/Current review for .*Rejected.*Concurrent/)
  await find('No matching use cases.')
  fill('Status', '')
  expect(screen.queryByText('Save review')).toBeNull()
  await edit()
  expect(screen.getByDisplayValue('Rejected')).toBeTruthy()
  expect(api.write).toHaveBeenCalledOnce()
})
it('prevents saving a missing case', async () => {
  api.detail.mockResolvedValueOnce(null)
  render(<App />)
  await find('Review')
  click('Review')
  await find(/Case unavailable/)
  expect(screen.queryByText('Save review')).toBeNull()
  expect(api.write).not.toHaveBeenCalled()
})
it('only reads after confirmed write and failed refresh', async () => {
  render(<App />)
  await edit()
  api.load.mockRejectedValueOnce(new Error('private'))
  fill('Review status', 'Testing')
  click('Save review')
  await find(/server returned/)
  expect(screen.queryByText('Review')).toBeNull()
  click('Refresh')
  await find('Review saved.')
  expect(api.write).toHaveBeenCalledOnce()
})
it.each(['AbortError', 'TimeoutError'])('keeps %s locked across matching reads and token renewal', async name => {
  api.write.mockImplementationOnce(async (_, pending) => {
    pending.state = 'unknown'
    throw new DOMException('private', name)
  })
  render(<App />)
  await save()
  await find(/Review changes are paused/)
  visibility(true)
  expect(screen.queryByText('Sample Author')).toBeNull()
  auth.current.mockResolvedValue({ ...session, access_token: 'renewed' })
  row = { ...row, status: 'Testing' }
  visibility(false)
  await find(/requested values are visible/)
  expect(screen.queryByText('I reviewed the current values')).toBeNull()
  click('Refresh')
  await find(/requested values are visible/)
  expect(screen.getByText('Review').hasAttribute('disabled')).toBe(true)
  expect(api.write).toHaveBeenCalledOnce()
  expect(screen.queryByText(/private/)).toBeNull()
})
it('allows explicit acknowledgement only after terminal response and matching fresh reads', async () => {
  api.write.mockImplementationOnce(async (_, pending) => {
    pending.state = 'returned'
    row = { ...row, status: 'Testing' }
  })
  render(<App />)
  await save()
  await find('I reviewed the current values')
  expect(screen.getByText('Review').hasAttribute('disabled')).toBe(true)
  click('I reviewed the current values')
  await find(/Results reviewed/)
  expect(screen.getByText('Review').hasAttribute('disabled')).toBe(false)
  expect(api.write).toHaveBeenCalledOnce()
})
it('locks double submission and drops an old completion on account replacement', async () => {
  let release!: () => void
  const delay = new Promise<void>(resolve => { release = resolve })
  api.write.mockImplementationOnce(async (_, pending) => {
    pending.state = 'unknown'
    await delay
    pending.state = 'confirmed'
  })
  render(<App />)
  await edit()
  fill('Review status', 'Testing')
  const form = document.querySelector('form')!
  fireEvent.submit(form)
  fireEvent.submit(form)
  expect(api.write).toHaveBeenCalledOnce()
  auth.current.mockResolvedValue({ ...session, user: { id: crypto.randomUUID() } })
  auth.tag.mockResolvedValue('different')
  api.load.mockResolvedValue({ ...data(), rows: [] })
  act(change)
  await find('No use cases yet.')
  await act(async () => release())
  expect(screen.queryByText('Review saved.')).toBeNull()
  expect(screen.queryByText(original.title)).toBeNull()
  expect(api.write.mock.calls[0][2].aborted).toBe(true)
})
it('retains the latest filters during a delayed list refresh', async () => {
  render(<App />)
  await find('Review')
  let release!: () => void
  const delay = new Promise<void>(resolve => { release = resolve })
  api.load.mockImplementationOnce(async () => { await delay; return data() })
  click('Refresh')
  fill('Status', 'In use')
  fill('Department', other.id)
  await act(async () => release())
  await waitFor(() => expect(screen.getByText('No matching use cases.')).toBeTruthy())
})

it('keeps a hidden in-flight request locked until its terminal response and a fresh read', async () => {
  let release!: () => void
  const delay = new Promise<void>(resolve => { release = resolve })
  api.write.mockImplementationOnce(async (_, pending) => {
    pending.state = 'unknown'
    await delay
    row = { ...row, ...pending.patch }
    pending.state = 'confirmed'
  })
  render(<App />)
  await save()
  visibility(true)
  visibility(false)
  await find(/Review changes are paused/)
  expect(screen.getByText('Review').hasAttribute('disabled')).toBe(true)
  await act(async () => release())
  expect(screen.queryByText('Review saved.')).toBeNull()
  click('Refresh')
  await find('Review saved.')
  expect(api.write).toHaveBeenCalledOnce()
})

it('does not publish stale author data after pagehide', async () => {
  let release!: () => void
  const delay = new Promise<void>(resolve => { release = resolve })
  api.load.mockImplementationOnce(async () => { await delay; return data() })
  render(<App />)
  await waitFor(() => expect(api.load).toHaveBeenCalledOnce())
  act(() => window.dispatchEvent(new Event('pagehide')))
  await act(async () => release())
  expect(screen.queryByText('Sample Author')).toBeNull()
  expect(screen.queryByText('Manager Review')).toBeNull()
})

it.each(['limit', 'rejected'] as const)('allows deliberate correction after %s', async state => {
  api.write.mockImplementationOnce(async (_, pending) => { pending.state = state })
  render(<App />)
  await save()
  await find(state === 'limit' ? /server length limit/ : /Review rejected/)
  expect(api.write).toHaveBeenCalledOnce()
  click('Save review')
  await find('Review saved.')
  expect(api.write).toHaveBeenCalledTimes(2)
})

it.each([true, false])('rereads zero rows outside filters (missing %s)', async missing => {
  api.write.mockImplementationOnce(async (_, pending) => {
    pending.state = 'zero'
    row = { ...row, manager_comment: 'Unrelated' }
    if (missing) {
      api.detail.mockResolvedValueOnce(null)
      api.load.mockResolvedValueOnce({ ...data(), rows: [] })
    }
  })
  render(<App />)
  await save()
  await find(missing ? /no longer available/ : /Review unconfirmed/)
  expect(api.detail).toHaveBeenCalledTimes(2)
  expect(api.load).toHaveBeenCalledTimes(2)
  expect(screen.queryByText(/Current review for/)).toBeNull()
  expect(api.write).toHaveBeenCalledOnce()
})

it.each([true, false])('protects a restored manager from a delayed write (settled %s)', async settled => {
  let release!: () => void
  const delay = new Promise<void>(resolve => { release = resolve })
  api.write.mockImplementationOnce(async (_, pending) => {
    pending.state = 'unknown'
    await delay
    if (settled) pending.state = 'confirmed'
  })
  render(<App />)
  await edit()
  fill('Manager comment (optional)', 'Private draft')
  click('Save review')
  auth.profile.mockResolvedValue('employee')
  act(change)
  await find('Access denied')
  const marker = api.write.mock.calls[0][1]
  expect(marker.patch).toEqual({})
  expect(marker.original).toBeUndefined()
  auth.profile.mockResolvedValue('manager')
  act(change)
  await find(/Review changes are paused/)
  expect(screen.queryByDisplayValue('Private draft')).toBeNull()
  await act(async () => release())
  expect(screen.getByText('Review').hasAttribute('disabled')).toBe(true)
  expect(screen.queryByText('Review saved.')).toBeNull()
  click('Refresh')
  if (settled) {
    await find('I reviewed the current values')
    click('I reviewed the current values')
    await find(/Results reviewed/)
  } else await find(/Review changes are paused/)
  expect(screen.getByText('Review').hasAttribute('disabled')).toBe(!settled)
  expect(api.detail).toHaveBeenCalledTimes(3)
  expect(api.write).toHaveBeenCalledOnce()
})

it('requires consistent reads before reporting a nullable comment conflict', async () => {
  api.write.mockImplementationOnce(async (_, pending) => {
    pending.state = 'zero'
    api.detail.mockResolvedValueOnce(row)
    row = { ...row, manager_comment: 'Concurrent' }
  })
  render(<App />)
  await edit()
  fill('Manager comment (optional)', 'Proposed')
  click('Save review')
  await find(/changed between reads/)
  expect(screen.queryByText('I reviewed the current values')).toBeNull()
  click('Refresh')
  await find(/A field you edited changed elsewhere/)
  await find(/Current review for .*Concurrent/)
  expect(api.write).toHaveBeenCalledOnce()
})

it('shows verified review values outside the filters only after consistent reads', async () => {
  api.write.mockImplementationOnce(async (_, pending) => {
    pending.state = 'returned'
    row = { ...row, status: 'Testing', manager_comment: 'Fresh feedback' }
    api.detail.mockResolvedValueOnce({ ...row, manager_comment: 'Earlier' })
  })
  render(<App />)
  await find('Review')
  fill('Status', 'Idea')
  await save()
  await find(/changed between reads/)
  expect(screen.queryByText('I reviewed the current values')).toBeNull()
  click('Refresh')
  await find('No matching use cases.')
  const recovery = await screen.findByRole('region', { name: 'Review recovery' })
  expect([...recovery.querySelectorAll('dd')].map(el => el.textContent))
    .toEqual([row.id, 'Testing', 'Fresh feedback'])
  expect(document.querySelector('article')).toBeNull()
  click('I reviewed the current values')
  await find(/Results reviewed/)
  expect(api.write).toHaveBeenCalledOnce()
})

it('uses only a fingerprint after demotion and fails closed without the affected case', async () => {
  api.write.mockImplementationOnce(async (_, pending) => {
    pending.state = 'returned'
    row = { ...row, status: 'Testing' }
  })
  render(<App />)
  await save()
  await find('I reviewed the current values')
  auth.profile.mockResolvedValue('employee')
  act(change)
  await find('Access denied')
  const marker = api.write.mock.calls[0][1]
  expect(marker.fingerprint).toMatch(/^[a-f0-9]{64}$/)
  expect(JSON.stringify(marker)).not.toContain(row.id)
  expect(document.body.textContent).not.toContain(row.id)
  const affected = row
  row = { ...row, id: crypto.randomUUID() }
  api.detail.mockClear()
  auth.profile.mockResolvedValue('manager')
  act(change)
  await find(/missing or inaccessible/)
  expect(api.detail).not.toHaveBeenCalled()
  expect(screen.queryByText('I reviewed the current values')).toBeNull()
  expect(screen.getByText('Review').hasAttribute('disabled')).toBe(true)
  row = { ...affected, manager_comment: 'Restored feedback' }
  api.detail.mockResolvedValueOnce(null)
  click('Refresh')
  await find(/missing or inaccessible/)
  expect(screen.queryByText('I reviewed the current values')).toBeNull()
  click('Refresh')
  const recovery = await screen.findByRole('region', { name: 'Review recovery' })
  expect(recovery.textContent).toContain(affected.id)
  expect(recovery.textContent).toContain('Restored feedback')
  expect(api.write).toHaveBeenCalledOnce()
})

it.each(['rejected', 'limit', 'unknown'] as const)(
  'restores access after %s and deletion during demotion only when safe', async outcome => {
    let finish!: () => void
    const delay = new Promise<void>(resolve => { finish = resolve })
    api.write.mockImplementationOnce(async (_, pending) => {
      pending.state = outcome
      await delay
    })
    render(<App />)
    await save()
    auth.profile.mockResolvedValue('employee')
    act(change)
    await find('Access denied')
    row = { ...row, id: crypto.randomUUID(), title: 'Remaining case' }
    await act(async () => finish())
    api.detail.mockClear()
    api.load.mockRejectedValueOnce(new Error('Verification failed'))
    auth.profile.mockResolvedValue('manager')
    act(change)
    await find(/Review changes are paused/)
    expect(screen.queryByText('Review')).toBeNull()
    click('Refresh')
    await find('Remaining case')
    expect(api.detail).not.toHaveBeenCalled()
    expect(screen.queryByText('I reviewed the current values')).toBeNull()
    if (outcome === 'unknown') {
      await find(/missing or inaccessible/)
      expect(screen.getByText('Review').hasAttribute('disabled')).toBe(true)
    } else {
      await find(outcome === 'limit' ? /HTTP 414/ : /Review rejected/)
      await edit()
      expect(api.detail.mock.calls[0][0]).toBe(row.id)
    }
    expect(api.write).toHaveBeenCalledOnce()
  })
