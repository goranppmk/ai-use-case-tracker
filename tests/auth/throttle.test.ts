import { afterEach, expect, it, vi } from 'vitest'

vi.mock('../../src/auth/config', () => ({
  origin: 'https://example.invalid', approvedKey: async () => 'synthetic',
}))
const input = { email: 'a@example.invalid', password: 'synthetic' }
const signup = { ...input, registration: { full_name: 'Example', department_id: 'fixture' } }
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  localStorage.clear()
  vi.resetModules()
})
it.each(['60', 'Wed, 21 Oct 2037 07:29:00 GMT'])('shares Retry-After %s across forms', async value => {
  const now = vi.spyOn(Date, 'now').mockReturnValue(Date.parse('Wed, 21 Oct 2037 07:28:00 GMT'))
  const send = vi.fn(async () => Response.json({ message: 'limited' },
    { status: 429, headers: { 'Retry-After': value } }))
  vi.stubGlobal('fetch', send)
  const api = await (await import('../../src/auth/client')).client()
  const message = await api.submit(input)
  vi.resetModules()
  const next = await (await import('../../src/auth/client')).client()
  expect(await next.submit(signup)).toBe(message)
  expect(send).toHaveBeenCalledTimes(1)
  expect(message).toContain('60 seconds')
  now.mockReturnValue(Date.parse('Wed, 21 Oct 2037 07:29:00 GMT'))
  expect(send).toHaveBeenCalledTimes(1)
  await next.submit(signup)
  expect(send).toHaveBeenCalledTimes(2)
  if (value === '60') {
    expect(await next.submit(input)).toContain('60 seconds')
    expect(send).toHaveBeenCalledTimes(2)
  }
})

it.each(['missing', 'inaccessible', '-1', '1.5', 'later', '0'])(
  'gives no invented wait for %s', async value => {
    const send = vi.fn(async () => {
      const response = Response.json({ message: 'limited' }, { status: 429 })
      if (value === 'inaccessible') {
        const get = response.headers.get.bind(response.headers)
        vi.spyOn(response.headers, 'get').mockImplementation(name => {
          if (name.toLowerCase() === 'retry-after') throw new Error()
          return get(name)
        })
      } else if (value !== 'missing') response.headers.set('Retry-After', value)
      return response
    })
    vi.stubGlobal('fetch', send)
    const api = await (await import('../../src/auth/client')).client()
    expect(await api.submit(signup)).toContain('wait time is unknown')
    expect(send).toHaveBeenCalledTimes(1)
  })

it('blocks an insert when the SDK supplies another bearer at dispatch', async () => {
  const send = vi.fn(async () => Response.json([]))
  vi.stubGlobal('fetch', send)
  const api = await (await import('../../src/auth/client')).client()
  const scope = new AbortController()
  const verify = vi.fn(async () => {})
  const session = { access_token: 'first', user: { id: crypto.randomUUID() } } as import('@supabase/supabase-js').Session
  const cases = api.cases(session, scope.signal, verify)
  const result = await cases.write({
    kind: 'create', baseline: new Set(),
    input: { title: 'Report', problem: 'Text', ai_tool: 'Claude',
      department_id: crypto.randomUUID(), hours_saved_per_week: '1' },
  }, scope.signal)
  expect(result).toBe('uncertain')
  expect(verify).toHaveBeenCalledOnce()
  expect(send).not.toHaveBeenCalled()
})

it('sends one bound insert with the matching SDK session bearer', async () => {
  const user = { id: crypto.randomUUID() }
  const token = 'offline-access'
  const fields = { title: 'Report', problem: 'Text', ai_tool: 'Claude',
    department_id: crypto.randomUUID(), hours_saved_per_week: '0.1234567890123456789' }
  const id = crypto.randomUUID()
  const send = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ user, access_token: token, refresh_token: 'offline-refresh',
      token_type: 'bearer', expires_in: 3600 }))
    .mockResolvedValueOnce(Response.json([{ ...fields, id, user_id: user.id,
      created_at: '2026-12-16T12:00:00Z', status: 'Idea', manager_comment: null }], { status: 201 }))
  vi.stubGlobal('fetch', send)
  const api = await (await import('../../src/auth/client')).client()
  expect(await api.submit(input)).toBeNull()
  const session = await api.current()
  if (!session) throw new Error('Expected offline session')
  send.mockClear()
  const signal = new AbortController().signal
  const verify = vi.fn(async () => {})
  const cases = api.cases(session, signal, verify)
  expect(await cases.write({ kind: 'create', baseline: new Set(), input: fields }, signal)).toEqual({ id })
  expect(send).toHaveBeenCalledOnce()
  const [url, init] = send.mock.calls[0]
  expect(new URL(String(url)).pathname).toBe('/rest/v1/use_cases')
  expect(init?.method).toBe('POST')
  expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer ' + token)
  expect(JSON.parse(String(init?.body))).toEqual(fields)
  expect(verify).not.toHaveBeenCalled()
})

it.each([true, false])('binds manager pages and the author RPC to the session (match %s)', async match => {
  const user = { id: crypto.randomUUID() }
  const send = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ user, access_token: 'offline-manager', refresh_token: 'offline-refresh',
      token_type: 'bearer', expires_in: 3600 }))
    .mockImplementation(async () => Response.json([]))
  vi.stubGlobal('fetch', send)
  const api = await (await import('../../src/auth/client')).client()
  expect(await api.submit(input)).toBeNull()
  const session = await api.current()
  if (!session) throw new Error('Missing fixture')
  send.mockClear()
  const signal = new AbortController().signal
  const manager = api.reviews(match ? session : { ...session, access_token: 'other' }, signal, async () => {})
  if (!match) {
    await expect(manager.load(signal)).rejects.toThrow()
    expect(send).not.toHaveBeenCalled()
    return
  }
  expect((await manager.load(signal)).rows).toEqual([])
  expect(send.mock.calls.map(([url]) => new URL(String(url)).pathname).sort()).toEqual([
    '/rest/v1/departments', '/rest/v1/rpc/case_authors', '/rest/v1/use_cases',
  ])
  for (const [, init] of send.mock.calls) {
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer offline-manager')
  }
})

it.each([true, false])('distinguishes a blocked bearer from a lost PATCH (match %s)', async match => {
  const user = { id: crypto.randomUUID() }
  const send = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ user, access_token: 'offline-manager', refresh_token: 'offline-refresh',
      token_type: 'bearer', expires_in: 3600 }))
    .mockRejectedValue(new TypeError('lost'))
  vi.stubGlobal('fetch', send)
  const api = await (await import('../../src/auth/client')).client()
  expect(await api.submit(input)).toBeNull()
  const session = await api.current()
  if (!session) throw new Error()
  send.mockClear()
  const signal = new AbortController().signal
  const manager = api.reviews(match ? session : { ...session, access_token: 'other' }, signal, async () => {})
  const id = crypto.randomUUID()
  const pending = { id, patch: { status: 'Testing' }, state: 'sending' } as const
  await manager.write({ id, status: 'Idea', user_id: user.id, title: 'Report', problem: 'Text',
    ai_tool: 'Other', department_id: crypto.randomUUID(), manager_comment: null,
    hours_saved_per_week: '1', created_at: '2026-12-16T12:00:00Z' }, pending, signal)
  expect(send).toHaveBeenCalledTimes(match ? 1 : 0)
  expect(pending.state).toBe(match ? 'unknown' : 'rejected')
})

it.each(['before', 'during SDK preparation', 'after'])('aborts %s actual PATCH dispatch', async when => {
  const user = { id: crypto.randomUUID() }
  const scope = new AbortController()
  const send = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ user, access_token: 'offline-manager', refresh_token: 'offline-refresh',
      token_type: 'bearer', expires_in: 3600 }))
    .mockImplementation(async () => {
      scope.abort()
      throw new DOMException('Cancelled', 'AbortError')
    })
  vi.stubGlobal('fetch', send)
  const api = await (await import('../../src/auth/client')).client()
  expect(await api.submit(input)).toBeNull()
  const session = await api.current()
  if (!session) throw new Error()
  send.mockClear()
  const signal = new AbortController().signal
  const manager = api.reviews(session, scope.signal, async () => {})
  if (when === 'before') scope.abort()
  if (when === 'during SDK preparation') {
    const combine = AbortSignal.any.bind(AbortSignal)
    vi.spyOn(AbortSignal, 'any').mockImplementationOnce(signals => {
      const bound = combine(signals)
      queueMicrotask(() => scope.abort())
      return bound
    })
  }
  const id = crypto.randomUUID()
  const pending = { id, patch: { status: 'Testing' }, state: 'sending' } as const
  await manager.write({ id, status: 'Idea', user_id: user.id, title: 'Report', problem: 'Text',
    ai_tool: 'Other', department_id: crypto.randomUUID(), manager_comment: null,
    hours_saved_per_week: '1', created_at: '2026-12-16T12:00:00Z' }, pending, signal)
  expect(send).toHaveBeenCalledTimes(when === 'after' ? 1 : 0)
  expect(pending.state).toBe(when === 'after' ? 'unknown' : 'rejected')
})
