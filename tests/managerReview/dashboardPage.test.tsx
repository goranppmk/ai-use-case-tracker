import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { createClient } from '@supabase/supabase-js'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from '../../src/App'
import { reviewRepository } from '../../src/managerReview/repository'
import type { Collection } from '../../src/managerReview/model'

const auth = vi.hoisted(() => ({
  current: vi.fn(), tag: vi.fn(), profile: vi.fn(), cases: vi.fn(), reviews: vi.fn(), subscribe: vi.fn(),
}))
vi.mock('../../src/auth/client', () => ({
  client: async () => auth, unavailable: 'Unavailable', configurationError: new Error(),
}))
const session = { user: { id: crypto.randomUUID() }, access_token: 'fixture', expires_at: Date.now()/1000 + 600 }
const dept = { id: crypto.randomUUID(), name: 'Production' }
const second = { id: crypto.randomUUID(), name: 'Quality' }
const row = {
  id: crypto.randomUUID(), user_id: session.user.id, department_id: dept.id,
  status: 'In use', ai_tool: 'Claude', hours_saved_per_week: '1.25', created_at: '2026-12-16T01:00:00Z',
  manager_comment: 'Private feedback', title: 'Private title', problem: 'Private problem',
}
const data = { rows: [row], authors: new Map([[row.user_id, 'Private name']]), departments: [dept, second] }
const load = vi.fn<(signal: AbortSignal) => Promise<Collection>>()
const write = vi.fn()
let change: () => void

beforeEach(() => {
  history.replaceState(null, '', '/dashboard')
  auth.current.mockResolvedValue(session)
  auth.tag.mockResolvedValue('fixture')
  auth.profile.mockResolvedValue('manager')
  auth.subscribe.mockImplementation(callback => { change = callback; return () => {} })
  auth.reviews.mockReturnValue({ load, write })
  load.mockResolvedValue(data)
})
afterEach(() => {
  cleanup()
  expect(write).not.toHaveBeenCalled()
  vi.resetAllMocks()
})

it.each(['employee', 'manager'])('offers dashboard navigation for the verified %s role as appropriate', async role => {
  history.replaceState(null, '', '/account')
  auth.profile.mockResolvedValue(role)
  render(<App />)
  await screen.findByText('My account')
  expect(screen.queryByText('Management Dashboard')?.getAttribute('href'))
    .toBe(role === 'manager' ? '/dashboard' : undefined)
  expect(screen.getByText('My use cases')).toBeTruthy()
  expect(load).not.toHaveBeenCalled()
})

it('denies direct employee access without a manager read', async () => {
  auth.profile.mockResolvedValue('employee')
  render(<App />)
  await screen.findByText('Access denied')
  expect(auth.reviews).not.toHaveBeenCalled()
  expect(screen.queryByRole('table')).toBeNull()
})

it('discards a successful owner-only read if the role changes during the request', async () => {
  load.mockImplementationOnce(async () => {
    auth.profile.mockResolvedValue('employee')
    await auth.reviews.mock.calls[0][2]()
    return data
  })
  render(<App />)
  await screen.findByText('Access denied')
  expect(screen.queryByText('1.25')).toBeNull()
})

it('ignores a late result after session replacement', async () => {
  let resolve!: (value: Collection) => void
  load.mockReturnValueOnce(new Promise(done => { resolve = done }))
  render(<App />)
  await screen.findByText('Loading dashboard…')
  expect(screen.queryByRole('table')).toBeNull()
  auth.current.mockResolvedValue({ ...session, user: { id: crypto.randomUUID() } })
  auth.tag.mockResolvedValue('replacement')
  load.mockResolvedValue({ ...data, rows: [] })
  act(change)
  await screen.findByText('No use cases yet.')
  expect(load.mock.calls[0][0].aborted).toBe(true)
  await act(async () => resolve(data))
  expect(screen.queryByText('1.25')).toBeNull()
  expect(screen.getAllByRole('table')).toHaveLength(2)
})

it('conceals the dashboard on pagehide and reads the new collection on return', async () => {
  render(<App />)
  await screen.findByText('Dashboard loaded.')
  act(() => window.dispatchEvent(new Event('pagehide')))
  expect(screen.queryByRole('table')).toBeNull()
  load.mockResolvedValue({ ...data, rows: [{ ...row, status: 'Testing', ai_tool: 'Other', department_id: second.id }] })
  act(() => document.dispatchEvent(new Event('visibilitychange')))
  await screen.findByText('No weekly savings recorded yet.')
  expect(screen.queryByText('1.25')).toBeNull()
  expect(screen.queryByText('No use cases yet.')).toBeNull()
  expect(screen.getByRole('row', { name: 'Other 1 0' })).toBeTruthy()
  expect(load).toHaveBeenCalledTimes(2)
})

// Exercise the actual decoder, role checks and keyset pagination with offline SDK responses.
function paged(failure = '') {
  const send = vi.fn<typeof fetch>(async (input, init) => {
    const { pathname, searchParams: q } = new URL(String(input))
    if (pathname.endsWith('departments')) return Response.json(q.has('id') ? [] :
      failure === 'department' ? [dept] : [dept, second].sort((a, b) => a.id.localeCompare(b.id)))
    if (pathname.endsWith('case_authors')) return Response.json(q.has('id') ? [] :
      [{ id: row.user_id, full_name: 'Private name' }])
    if (!q.has('or')) return Response.json([row])
    if (failure === 'page') return Response.json({ message: 'Private failure' }, { status: 503 })
    const older = { ...row, id: second.id, created_at: '2026-12-15T01:00:00Z', department_id: second.id,
      hours_saved_per_week: failure === 'hours' ? '-1' : '0.25', ai_tool: failure === 'tool' ? 'invalid' : 'Claude',
      status: failure === 'status' ? 'invalid' : 'In use' }
    expect(init?.method).toBe('GET')
    return Response.json(q.get('or')?.includes(row.id) ? [older] : [])
  })
  const sdk = createClient('https://example.invalid', 'fixture', {
    accessToken: async () => 'fixture', global: { fetch: send },
  })
  const verify = vi.fn(async () => {})
  const api = reviewRepository(sdk, verify, signal => signal)
  load.mockImplementation(api.load)
  return { send, verify }
}

it('uses one verified load across short pages and displays only labeled aggregates', async () => {
  const { send, verify } = paged()
  render(<App />)
  const table = await screen.findByRole('table', { name: 'AI tool usage and savings' })
  expect(within(table).getAllByRole('columnheader')).toHaveLength(3)
  expect(within(table).getAllByRole('rowheader')).toHaveLength(5)
  expect(within(table).getByRole('row', { name: 'Claude 2 1.5' })).toBeTruthy()
  expect(screen.getAllByText('1.5')).toHaveLength(2)
  expect(screen.getByRole('row', { name: 'Quality 0.25' })).toBeTruthy()
  expect(screen.getAllByRole('listitem')).toHaveLength(4)
  expect(document.body.textContent).not.toContain('Private')
  expect(document.body.textContent).not.toContain(row.id)
  expect(load).toHaveBeenCalledOnce()
  expect(verify).toHaveBeenCalledTimes(2)
  expect(send.mock.calls.every(([, init]) => init?.method === 'GET')).toBe(true)
})

it.each(['page', 'hours', 'tool', 'status', 'department'])('withholds incomplete figures on invalid %s and retries', async failure => {
  paged(failure)
  render(<App />)
  await screen.findByRole('alert')
  expect(screen.queryByRole('table')).toBeNull()
  expect(screen.queryByText('1.25')).toBeNull()
  expect(document.body.textContent).not.toContain('Private')
  load.mockResolvedValue(data)
  fireEvent.click(screen.getByText('Try again'))
  await waitFor(() => expect(screen.getAllByText('1.25')).toHaveLength(3))
  expect(load).toHaveBeenCalledTimes(2)
})
