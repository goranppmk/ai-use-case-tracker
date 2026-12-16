import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { controller } from '../../src/auth/controller'
import { pendingKey, type State } from '../../src/auth/state'

const api = vi.hoisted(() => ({
  reviews: vi.fn(), cases: vi.fn(), current: vi.fn(), tag: vi.fn(), profile: vi.fn(), subscribe: vi.fn(), submit: vi.fn(), logout: vi.fn(),
}))
vi.mock('../../src/auth/client', () => ({
  client: async () => api, configurationError: new Error(), unavailable: 'Try later',
}))
const account = { user: { id: 'fixture' }, access_token: 'first', expires_at: Date.now() / 1000 + 600 }
const second = { ...account, access_token: 'second' }
let state: State
let auth: ReturnType<typeof controller>
let dispose: () => void
let change: () => void
function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>(done => { resolve = done })
  return { promise, resolve }
}
const tick = () => vi.advanceTimersByTimeAsync(5)
beforeEach(() => {
  vi.useFakeTimers()
  api.current.mockResolvedValue(account)
  api.tag.mockImplementation(s => s.access_token)
  api.profile.mockResolvedValue('manager')
  api.subscribe.mockImplementation(cb => { change = cb; return vi.fn() })
  auth = controller(s => { state = s })
  dispose = auth.mount()
})
afterEach(() => {
  dispose()
  vi.restoreAllMocks()
  localStorage.clear()
  vi.useRealTimers()
  vi.resetAllMocks()
})
it('defers SDK calls outside callbacks and coalesces events', async () => {
  await tick()
  change()
  change()
  expect(state.phase).toBe('verifying')
  expect(api.profile).toHaveBeenCalledTimes(1)
  await tick()
  expect(api.profile).toHaveBeenCalledTimes(2)
  expect(state.phase).toBe('manager')
})
it('drops a delayed manager response after a different identity arrives', async () => {
  const delayed = deferred<string>()
  api.profile.mockReturnValueOnce(delayed.promise)
  await tick()
  api.current.mockResolvedValue(second)
  api.profile.mockResolvedValue('employee')
  change()
  await tick()
  delayed.resolve('manager')
  await tick()
  expect(state.phase).toBe('employee')
})
it('rechecks role on visibility and expiration and honors signout', async () => {
  api.current.mockResolvedValue({ ...account, expires_at: Date.now()/1000 + 1 })
  await tick()
  expect(state.phase).toBe('manager')
  api.current.mockResolvedValue(second)
  api.profile.mockResolvedValue('employee')
  await vi.advanceTimersByTimeAsync(1010)
  expect(state.phase).toBe('employee')
  api.current.mockResolvedValue(null)
  document.dispatchEvent(new Event('visibilitychange'))
  await tick()
  expect(state.phase).toBe('signedOut')
})
it('fails closed on transport failure and allows a deliberate recheck', async () => {
  api.current.mockRejectedValueOnce(new Error())
  await tick()
  expect(state.phase).toBe('unavailable')
  auth.retry()
  await tick()
  expect(state.phase).toBe('manager')
})
it('fails closed when storage cannot be read', async () => {
  await tick()
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error() })
  change()
  await tick()
  expect(state.recovery).toBe('storage')
})
it.each([true, false])('retains uncertain logout across remount (session remains %s)', async remains => {
  await tick()
  api.logout.mockImplementation(async () => {
    if (!remains) api.current.mockResolvedValue(null)
    throw new Error()
  })
  await auth.logout()
  expect(state.phase).toBe('unconfirmed')
  dispose()
  auth = controller(s => { state = s })
  dispose = auth.mount()
  await tick()
  expect(state.recovery).toBe(remains ? 'retry' : 'fresh')
  expect(localStorage.getItem(pendingKey)).toBe('first')
  api.current.mockResolvedValue(second)
  await auth.logout()
  expect(api.logout).toHaveBeenCalledTimes(1)
  expect(state.phase).toBe('unconfirmed')
})
it('responds to an in-progress logout in another tab', async () => {
  await tick()
  localStorage.setItem(pendingKey, 'first')
  window.dispatchEvent(new StorageEvent('storage', { key: pendingKey }))
  await tick()
  expect(state.phase).toBe('unconfirmed')
})
it('does not replay timed out mutations or honor late successful responses', async () => {
  api.current.mockResolvedValue(null)
  await tick()
  const late = deferred<null>()
  api.submit.mockReturnValue(late.promise)
  const input = { email: 'a@example.invalid', password: 'example' }
  void auth.submit(input)
  await vi.advanceTimersByTimeAsync(21000)
  expect(state.recovery).toBe('reload')
  void auth.submit(input)
  late.resolve(null)
  change()
  await tick()
  expect(api.submit).toHaveBeenCalledTimes(1)
  expect(state.phase).toBe('unavailable')
})
it('cleans up a StrictMode style start before the client resolves', async () => {
  await tick()
  const previous = api.subscribe.mock.results[0].value
  dispose()
  expect(previous).toHaveBeenCalledOnce()
  api.subscribe.mockClear()
  const discard = controller(s => { state = s }).mount()
  discard()
  auth = controller(s => { state = s })
  dispose = auth.mount()
  await tick()
  expect(api.subscribe).toHaveBeenCalledTimes(1)
})

it('blocks profile reads that never settle and supports retry', async () => {
  api.profile.mockReturnValueOnce(new Promise(() => {}))
  await vi.advanceTimersByTimeAsync(21000)
  expect(state.phase).toBe('unavailable')
  expect(state.recovery).toBe('reload')
})
it('keeps the original session marker on a logout timeout', async () => {
  await tick()
  api.logout.mockReturnValueOnce(new Promise(() => {}))
  void auth.logout()
  await vi.advanceTimersByTimeAsync(21000)
  expect(state.phase).toBe('unconfirmed')
  expect(localStorage.getItem(pendingKey)).toBe('first')
  void auth.logout()
  expect(api.logout).toHaveBeenCalledTimes(1)
})
it('retires expired access when renewal cannot restore a session', async () => {
  api.current.mockResolvedValue({ ...account, expires_at: Date.now()/1000 + 1 })
  await tick()
  expect(state.phase).toBe('manager')
  api.current.mockResolvedValue(null)
  await vi.advanceTimersByTimeAsync(1100)
  expect(state.phase).toBe('signedOut')
})

it('never revokes a replacement session appearing during logout', async () => {
  await tick()
  api.current.mockResolvedValueOnce(account).mockResolvedValue(second)
  await auth.logout()
  expect(api.logout).not.toHaveBeenCalled()
  expect(state.phase).toBe('unconfirmed')
  expect(localStorage.getItem(pendingKey)).toBe('first')
})
it.each(['current', 'tag', 'initial'] as const)('keeps logout blocked after %s failure', async failure => {
  if (failure !== 'initial') {
    await tick()
    expect(state.phase).toBe('manager')
    change()
  }
  const read = failure === 'tag' ? api.tag : api.current
  read.mockRejectedValue(new Error())
  await tick()
  expect(state.phase).toBe('unavailable')
  await auth.logout()
  api.current.mockResolvedValue(account)
  api.tag.mockImplementation(s => s.access_token)
  change()
  await tick()
  expect(state.phase).toBe('unconfirmed')
  expect(state.recovery).toBe(failure === 'initial' ? 'reload' : 'retry')
  expect(localStorage.getItem(pendingKey)).toBe(failure === 'initial' ? 'unknown' : 'first')
  const other = controller(s => { state = s }).mount()
  await tick()
  expect(state.phase).toBe('unconfirmed')
  expect(api.logout).not.toHaveBeenCalled()
  other()
})
it('does not revoke a replacement after failed revalidation', async () => {
  await tick()
  change()
  api.current.mockRejectedValueOnce(new Error())
  await tick()
  api.current.mockResolvedValue(second)
  await auth.logout()
  change()
  await tick()
  expect(state.recovery).toBe('reload')
  expect(state.message).toContain('Contact the project owner')
  expect(localStorage.getItem(pendingKey)).toBe('first')
  expect(api.logout).not.toHaveBeenCalled()
})

it('requires deliberate recovery after an unknown session disappears', async () => {
  api.tag.mockRejectedValueOnce(new Error())
  await tick()
  await auth.logout()
  expect(state.message).toContain('Contact the project owner')
  api.current.mockResolvedValue(null)
  change()
  await tick()
  expect(state.phase).toBe('unconfirmed')
  expect(state.recovery).toBe('fresh')
  expect(localStorage.getItem(pendingKey)).toBe('unknown')
  expect(api.logout).not.toHaveBeenCalled()
})

it('keeps only the same manager session barrier and clears it on demotion', async () => {
  await tick()
  const review = state.access!.review!
  review.barrier.current = { id: 'sample', patch: { status: 'Testing' }, state: 'unknown' }
  api.current.mockResolvedValue(second)
  api.tag.mockResolvedValue('first')
  change()
  await tick()
  expect(review.signal.aborted).toBe(true)
  expect(state.access?.review?.barrier).toBe(review.barrier)
  expect(state.access?.review?.barrier.current?.state).toBe('unknown')
  api.profile.mockResolvedValue('employee')
  change()
  await tick()
  expect(state.phase).toBe('employee')
  expect(state.access?.review).toBeUndefined()
  expect(review.barrier.current).toBeUndefined()
})

it('restores only the fingerprint and live outcome after losing manager access', async () => {
  await tick()
  const review = state.access!.review!
  const pending: import('../../src/managerReview/model').PendingReview = {
    id: crypto.randomUUID(), fingerprint: 'a'.repeat(64), patch: { manager_comment: 'Draft' },
    original: { manager_comment: 'Original' }, state: 'unknown',
  }
  review.barrier.current = pending
  api.profile.mockResolvedValue('employee')
  change()
  await tick()
  expect(review.barrier.current).toBeUndefined()
  api.profile.mockResolvedValue('manager')
  change()
  await tick()
  const restored = state.access!.review!.barrier.current
  expect(restored).toStrictEqual({ fingerprint: pending.fingerprint, state: 'unknown' })
  pending.state = 'confirmed'
  expect(restored?.state).toBe('confirmed')
  expect(state.access!.review!.barrier.current).toBe(restored)
})
