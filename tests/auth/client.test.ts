import { beforeEach, expect, it, vi } from 'vitest'
import type { Session } from '@supabase/supabase-js'
import { client } from '../../src/auth/client'

const mocks = vi.hoisted(() => ({
  single: vi.fn(), getUser: vi.fn(), login: vi.fn(), signup: vi.fn(),
}))
vi.mock('../../src/auth/config', () => ({ origin: 'https://example.invalid', approvedKey: async () => 'synthetic' }))
vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    auth: { getUser: mocks.getUser, signInWithPassword: mocks.login, signUp: mocks.signup },
    from: () => ({ select: () => ({ eq: () => ({ abortSignal: () => ({ single: mocks.single }) }) }) }),
  }),
}))
const session = { user: { id: 'a' }, access_token: 'synthetic' } as Session
const input = { email: 'a@example.invalid', password: 'synthetic' }
beforeEach(() => {
  vi.resetAllMocks()
  mocks.getUser.mockResolvedValue({ data: { user: { id: 'a' } } })
})
it.each([null, [], [{ id: 'a' }, { id: 'b' }], { id: 'b', role: 'manager' },
  { id: 'a', role: 'other' }])('rejects invalid profiles %#', async data => {
  mocks.single.mockResolvedValue({ data })
  await expect((await client()).profile(session)).rejects.toThrow()
})
it('requires the current Auth identity', async () => {
  mocks.getUser.mockResolvedValue({ data: { user: { id: 'b' } } })
  await expect((await client()).profile(session)).rejects.toThrow()
  expect(mocks.single).not.toHaveBeenCalled()
})
it('fails closed on profile permission errors', async () => {
  mocks.single.mockResolvedValue({ data: { id: 'a', role: 'manager' }, error: {} })
  await expect((await client()).profile(session)).rejects.toThrow()
})
it.each(['unknown email', 'incorrect password'])('uses generic feedback for %s', async message => {
  mocks.login.mockResolvedValue({ error: { code: 'invalid_credentials', message } })
  expect(await (await client()).submit(input)).toBe('Check your email and password and try again.')
})
it.each([['duplicate', { error: { status: 422 }, data: {} }, 'Could not confirm'],
  ['throttle', { error: { status: 429 } }, 'Too many attempts'],
  ['missing session', { data: { user: { identities: [{}] } } }, 'Please log in']])(
  'handles signup %s', async (_, result, expected) => {
    mocks.signup.mockResolvedValue(result)
    const message = await (await client()).submit({
      ...input, registration: { full_name: 'Local Example', department_id: 'fixture' },
    })
    expect(message).toContain(expected)
  })
