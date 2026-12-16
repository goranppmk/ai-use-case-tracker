import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from '../../src/App'
import type { Access } from '../../src/auth/state'
import { tools, statuses } from '../../src/useCases/model'

const auth = vi.hoisted(() => ({
  subscribe: vi.fn(), profile: vi.fn(), current: vi.fn(), tag: vi.fn(), reviews: vi.fn(), cases: vi.fn(),
}))
vi.mock('../../src/auth/client', () => ({
  client: async () => auth, configurationError: new Error(), unavailable: 'Unavailable',
}))
const dept = { id: crypto.randomUUID(), name: 'Quality' }
const other = { id: crypto.randomUUID(), name: 'Finance' }
const row = {
  id: crypto.randomUUID(), user_id: crypto.randomUUID(), title: 'Report', ai_tool: 'Claude',
  problem: 'Long\nproblem', status: 'Idea', hours_saved_per_week: '0.123456789012345678901',
  manager_comment: null, created_at: '2026-12-15T12:00:00Z', department_id: dept.id,
}
const api = {
  list: vi.fn<Access['cases']['list']>(), one: vi.fn<Access['cases']['one']>(),
  departments: vi.fn<Access['cases']['departments']>(), write: vi.fn<Access['cases']['write']>(),
}
const click = (name: string, index = 0) => fireEvent.click(screen.getAllByText(name)[index])
const fill = (name: string, value: string) => fireEvent.change(screen.getByLabelText(name), { target: { value } })
const find = (name: string | RegExp) => screen.findByText(name)
const ready = async () => {
  await waitFor(() => {
    expect(screen.getByText('Refresh').hasAttribute('disabled')).toBe(false)
    expect(screen.getByText('Create use case').hasAttribute('disabled')).toBe(false)
  })
}
const session = { user: { id: row.user_id }, access_token: 'fixture', expires_at: Date.now()/1000 + 3600 }
function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>(done => { resolve = done })
  return { resolve, promise }
}
let change: () => void
beforeEach(() => {
  // jsdom lacks native modal methods. Chrome separately exercises focus and Escape.
  HTMLDialogElement.prototype.showModal = function () { this.open = true }
  HTMLDialogElement.prototype.close = function () { this.open = false }
  history.replaceState(null, '', '/my-use-cases')
  auth.tag.mockResolvedValue('tag')
  auth.current.mockResolvedValue(session)
  auth.profile.mockResolvedValue('employee')
  auth.subscribe.mockImplementation(fn => { change = fn; return () => {} })
  auth.cases.mockReturnValue(api)
  api.list.mockResolvedValue([row])
  api.one.mockResolvedValue(row)
  api.departments.mockResolvedValue([dept, other])
  api.write.mockResolvedValue({ id: row.id })
})
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.resetAllMocks() })

function complete(tool = 'Claude', hours = row.hours_saved_per_week) {
  fill('Title', row.title)
  fill('Problem it solves', row.problem)
  fill('AI tool', tool)
  fill('Department', dept.id)
  fill('Hours saved per week', hours)
}
it.each(['employee', 'manager'])('supports all tools and cancels creation as %s', async role => {
  auth.profile.mockResolvedValue(role)
  api.list.mockResolvedValue([])
  render(<App />)
  await find('No use cases yet.')
  click('Create use case'); click('Cancel')
  expect(api.write).not.toHaveBeenCalled()
  for (const [i, tool] of tools.entries()) {
    click('Create use case')
    complete(tool, i ? '0' : row.hours_saved_per_week)
    click('Save')
    await ready()
    expect(api.write).toHaveBeenCalledTimes(i + 1)
    expect(api.write.mock.calls[i][0]).toMatchObject({ kind: 'create', input: {
      ai_tool: tool, department_id: dept.id, problem: row.problem, hours_saved_per_week: i ? '0' : row.hours_saved_per_week,
    } })
  }
})
it.each(['employee', 'manager'])('edits all statuses as %s while review changes', async role => {
  auth.profile.mockResolvedValue(role)
  render(<App />)
  await ready()
  for (const [i, status] of statuses.entries()) {
    const current = { ...row, status, title: 'Current' }
    api.one.mockResolvedValue(current)
    click('Edit')
    await screen.findByDisplayValue('Current')
    click('Cancel')
    expect(api.write).toHaveBeenCalledTimes(i)
    click('Edit')
    await screen.findByDisplayValue('Current')
    complete('Other', '1.25')
    fill('Department', other.id)
    fill('Problem it solves', 'Updated')
    api.list.mockResolvedValue([{ ...row, manager_comment: '<b>Review ' + i + '</b>', status: 'Testing' }])
    click('Save')
    await find('<b>Review ' + i + '</b>')
    expect(api.write.mock.calls[i][0]).toMatchObject({ kind: 'update', original: current,
      input: { title: row.title, problem: 'Updated', ai_tool: 'Other', department_id: other.id, hours_saved_per_week: '1.25' } })
    expect(document.querySelector('article b')).toBeNull()
  }
})
it.each(['Create use case', 'Edit'])('retains corrections on %s and prevents stale department writes', async action => {
  render(<App />)
  await ready()
  click(action)
  await screen.findByText('Save')
  complete('Other', '-1')
  fill('Title', '  ')
  click('Save')
  expect(document.activeElement).toBe(screen.getByLabelText('Title'))
  expect(screen.getAllByRole('alert')).toHaveLength(2)
  expect((screen.getByLabelText('Problem it solves') as HTMLTextAreaElement).value).toBe(row.problem)
  complete()
  api.departments.mockResolvedValue([other])
  click('Save')
  await find('Select a current department.')
  expect(api.write).not.toHaveBeenCalled()
  fill('Department', other.id)
  api.write.mockResolvedValueOnce('department')
  click('Save')
  await find(/Check your department selection/)
  expect(screen.getByDisplayValue(row.title)).toBeTruthy()
})
it('keeps lookup failures separate and recovers empty choices', async () => {
  api.departments.mockRejectedValueOnce(new Error()).mockResolvedValueOnce([])
  render(<App />)
  await ready()
  click('Create use case')
  expect(screen.getByText('Save').hasAttribute('disabled')).toBe(true)
  click('Reload departments')
  await waitFor(() => expect(api.departments).toHaveBeenCalledTimes(2))
  click('Reload departments')
  await find('Finance')
})
it('targets duplicate titles by ID, handles denial, missing rows and final removal', async () => {
  const second = { ...row, id: crypto.randomUUID() }
  api.list.mockResolvedValueOnce([row, second])
  render(<App />)
  await ready()
  click('Delete', 1); click('Cancel')
  expect(api.write).not.toHaveBeenCalled()
  click('Delete', 1); click('Confirm deletion')
  await ready()
  expect(api.write.mock.calls[0][0]).toEqual({ kind: 'delete', original: second })
  expect(document.activeElement).toBe(screen.getByText('Edit'))
  api.write.mockResolvedValueOnce('rejected').mockResolvedValueOnce('missing')
  click('Delete'); click('Confirm deletion')
  await find(/Could not delete/)
  click('Delete'); click('Confirm deletion')
  await find(/may be unavailable/)
  api.list.mockResolvedValue([])
  click('Delete'); click('Confirm deletion')
  await find('No use cases yet.')
  expect(document.activeElement).toBe(screen.getByText('Create use case'))
})
it('locks before validation, reconciles delayed identical candidates without replay', async () => {
  const delayed = deferred<typeof dept[]>()
  render(<App />)
  await ready()
  api.departments.mockReturnValueOnce(delayed.promise)
  api.write.mockRejectedValueOnce(new Error('private diagnostic'))
  click('Create use case'); complete()
  const form = document.querySelector('form')!
  fireEvent.submit(form); fireEvent.submit(form)
  expect(api.write).not.toHaveBeenCalled()
  await act(async () => delayed.resolve([dept]))
  await find(/Changes may still be pending/)
  expect(screen.getByText('Create use case').hasAttribute('disabled')).toBe(true)
  expect(screen.queryByText(/private diagnostic/)).toBeNull()
  api.list.mockResolvedValue([row, { ...row, id: crypto.randomUUID() }, { ...row, id: crypto.randomUUID() }])
  click('Refresh')
  await find('I reviewed the results')
  expect(screen.getAllByText('Possible new entry')).toHaveLength(2)
  click('I reviewed the results')
  expect(api.write).toHaveBeenCalledTimes(1)
  expect(screen.queryByText('Use case created.')).toBeNull()
})
it.each(['Edit', 'Delete'])('requires read reconciliation for ambiguous %s', async action => {
  render(<App />)
  await ready()
  api.write.mockResolvedValueOnce('uncertain')
  api.list.mockRejectedValueOnce(new Error()).mockResolvedValue(action === 'Edit' ? [{ ...row, title: 'New' }] : [])
  click(action)
  if (action === 'Edit') {
    await find('Save'); fill('Title', 'New'); click('Save')
  } else click('Confirm deletion')
  await find(/Could not load the complete list/)
  expect(screen.getByText('Create use case').hasAttribute('disabled')).toBe(true)
  click('Refresh')
  await find('I reviewed the results')
  expect(api.write).toHaveBeenCalledTimes(1)
})
it('keeps confirmed success separate from failed refresh', async () => {
  render(<App />)
  await ready()
  api.list.mockRejectedValueOnce(new Error())
  click('Delete'); click('Confirm deletion')
  await find(/Could not load the complete list/)
  expect(screen.getByText('Use case deleted.')).toBeTruthy()
  expect(screen.queryByText('Delete')).toBeNull()
  click('Refresh'); await ready()
  expect(api.write).toHaveBeenCalledTimes(1)
})
it('drops obsolete reads and clears drafts and confirmation on same-role changes', async () => {
  const slow = deferred<typeof row[]>()
  api.list.mockReturnValueOnce(slow.promise)
  render(<App />)
  await waitFor(() => expect(api.list).toHaveBeenCalled())
  act(change)
  await ready()
  await act(async () => slow.resolve([{ ...row, title: 'Obsolete' }]))
  expect(screen.queryByText('Obsolete')).toBeNull()
  click('Create use case'); complete()
  act(change)
  await ready()
  expect(screen.queryByLabelText('Title')).toBeNull()
  click('Delete')
  act(() => window.dispatchEvent(new Event('pagehide')))
  expect(screen.queryByText('Confirm deletion')).toBeNull()
  expect(screen.queryByText(row.title)).toBeNull()
  expect(api.write).not.toHaveBeenCalled()
})
it('conceals the list when an empty result triggers failed profile verification', async () => {
  render(<App />)
  await ready()
  auth.profile.mockRejectedValueOnce(new Error())
  api.list.mockImplementationOnce(async () => { await auth.cases.mock.calls[0][2](); return [] })
  click('Refresh')
  await find('Check again')
  expect(screen.queryByText(row.title)).toBeNull()
})

it('discards delayed department validation after an account switch', async () => {
  render(<App />)
  await ready()
  const delayed = deferred<typeof dept[]>()
  api.departments.mockReturnValueOnce(delayed.promise)
  click('Create use case')
  complete()
  click('Save')
  auth.current.mockResolvedValue({ ...session, access_token: 'next' })
  api.list.mockResolvedValue([])
  act(change)
  await find('No use cases yet.')
  await act(async () => delayed.resolve([dept]))
  expect(api.write).not.toHaveBeenCalled()
  expect(screen.queryByLabelText('Title')).toBeNull()
})

it('ignores late mutation results across pagehide and stops double confirmation', async () => {
  render(<App />)
  await ready()
  const delayed = deferred<{ id: string }>()
  api.write.mockReturnValueOnce(delayed.promise)
  click('Delete')
  click('Confirm deletion')
  click('Confirm deletion')
  expect(api.write).toHaveBeenCalledTimes(1)
  act(() => window.dispatchEvent(new Event('pagehide')))
  expect(api.write.mock.calls[0][1].aborted).toBe(true)
  await act(async () => delayed.resolve({ id: row.id }))
  expect(screen.queryByText('Use case deleted.')).toBeNull()
  expect(api.list).toHaveBeenCalledTimes(1)
})

it('rejects pasted multiline titles without replacing valid text', async () => {
  render(<App />)
  await ready()
  click('Create use case')
  complete()
  fireEvent.paste(screen.getByLabelText('Title'), { clipboardData: { getData: () => 'A\nB' } })
  click('Save')
  await find(/Paste a single line/)
  expect(screen.getByDisplayValue(row.title)).toBeTruthy()
  expect(api.write).not.toHaveBeenCalled()
})

it('does not claim success for a single matching new entry after a lost response', async () => {
  api.list.mockResolvedValueOnce([]).mockResolvedValueOnce([]).mockResolvedValue([row])
  api.write.mockResolvedValueOnce('uncertain')
  render(<App />)
  await ready()
  click('Create use case')
  complete()
  click('Save')
  await find('Possible new entry')
  expect(screen.getByText('Create use case').hasAttribute('disabled')).toBe(true)
  expect(screen.queryByText('Use case created.')).toBeNull()
  expect(api.write).toHaveBeenCalledTimes(1)
})

function visibility(hidden: boolean) {
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(hidden)
  act(() => document.dispatchEvent(new Event('visibilitychange')))
}

it('keeps a delayed insert locked across visibility loss and same-session token renewal', async () => {
  const delayed = deferred<{ id: string }>()
  api.list.mockResolvedValue([])
  api.write.mockReturnValueOnce(delayed.promise)
  render(<App />)
  await ready()
  click('Create use case')
  complete()
  click('Save')
  await waitFor(() => expect(api.write).toHaveBeenCalledOnce())
  visibility(true)
  expect(screen.queryByLabelText('Title')).toBeNull()
  auth.current.mockResolvedValue({ ...session, access_token: 'renewed' })
  visibility(false)
  await find(/Changes may still be pending/)
  expect(api.list).toHaveBeenCalledTimes(3)
  click('Create use case')
  expect(screen.queryByLabelText('Title')).toBeNull()
  api.list.mockResolvedValue([row])
  click('Refresh')
  await find(row.title)
  expect(screen.queryByText('I reviewed the results')).toBeNull()
  await act(async () => delayed.resolve({ id: row.id }))
  expect(screen.queryByText('Use case created.')).toBeNull()
  click('Refresh')
  await find('Possible new entry')
  expect(screen.getByText('Create use case').hasAttribute('disabled')).toBe(true)
  click('I reviewed the results')
  await ready()
  expect(api.write).toHaveBeenCalledOnce()
})

it.each(['session', 'account'])('keeps unresolved recovery until a different %s is verified', async identity => {
  api.list.mockResolvedValue([])
  api.write.mockResolvedValueOnce('uncertain')
  render(<App />)
  await ready()
  click('Create use case')
  complete()
  click('Save')
  await find(/Changes may still be pending/)
  visibility(true)
  api.list.mockRejectedValueOnce(new Error())
  visibility(false)
  await find(/Could not load the complete list/)
  act(change)
  await find(/Changes may still be pending/)
  expect(screen.getByText('Create use case').hasAttribute('disabled')).toBe(true)
  api.list.mockResolvedValue([row])
  click('Refresh')
  await find('Possible new entry')
  if (identity === 'session') auth.tag.mockResolvedValue('different')
  else auth.current.mockResolvedValue({ ...session, user: { id: crypto.randomUUID() } })
  api.list.mockResolvedValue([])
  act(change)
  await ready()
  expect(screen.queryByText('Possible new entry')).toBeNull()
  expect(screen.queryByText(row.title)).toBeNull()
  expect(screen.queryByText('I reviewed the results')).toBeNull()
  expect(api.write).toHaveBeenCalledOnce()
})
