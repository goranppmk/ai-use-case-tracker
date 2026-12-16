import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import App from '../../src/App'

const profile = vi.hoisted(() => vi.fn())
vi.mock('../../src/auth/client', () => ({
  configurationError: new Error(), unavailable: 'Verification failed',
  client: async () => ({
    current: async () => ({ access_token: 'mock', user: { user_metadata: { role: 'manager' } },
      expires_at: Date.now()/1000 + 1000 }),
    reviews: () => ({ load: async () => ({ rows: [], departments: [], authors: new Map() }) }),
    cases: () => ({}), tag: async () => 'tag', subscribe: () => () => {}, profile,
  }),
}))
afterEach(() => { cleanup(); profile.mockReset() })
it.each([['manager', '/manager', 'Manager access'], ['employee', '/manager', 'Access denied'],
  ['employee', '/account', 'My account'], ['manager', '/account', 'My account']])(
  'uses the verified %s profile on %s', async (role, path, title) => {
    history.replaceState(null, '', path)
    profile.mockResolvedValue(role)
    render(<App />)
    expect(screen.queryByRole('heading')).toBeNull()
    await screen.findByRole('heading', { name: title })
  })
it('shows recovery without protected UI when verification fails', async () => {
  history.replaceState(null, '', '/manager')
  profile.mockRejectedValue(new Error())
  render(<App />)
  await screen.findByText('Check again')
  expect(screen.queryByText('Manager access')).toBeNull()
})
