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
