import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import App from '../../src/App'
import { departments } from '../../src/auth/validation'

// Keep the SDK, client adapter, controller and form. Replace only configuration and transport.
vi.mock('../../src/auth/config', () => ({
  origin: 'https://example.invalid', approvedKey: async () => 'synthetic',
}))

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  history.replaceState(null, '', '/')
})

it('reports uncertain signup on HTTP 500 without exposing server details or replaying', async () => {
  const transport = vi.fn(async () => new Response(JSON.stringify({
    code: 'unexpected_failure', msg: 'private database diagnostic',
  }), { status: 500, headers: { 'Content-Type': 'application/json' } }))
  vi.stubGlobal('fetch', transport)
  history.replaceState(null, '', '/register')
  render(<App />)
  const button = await screen.findByRole('button', { name: 'Create account' })
  for (const [label, value] of [
    ['Full name', 'Local Example'], ['Email address', 'local@example.invalid'],
    ['Department', departments[0].id], ['Password', 'synthetic'],
  ]) fireEvent.change(screen.getByLabelText(label), { target: { value } })
  fireEvent.click(button)
  expect((await screen.findByRole('alert')).textContent).toBe(
    'Registration could not be confirmed. Reload to check your session, then try logging in.')
  expect(screen.getByRole('button', { name: 'Reload' })).toBeTruthy()
  expect(document.body.textContent).not.toMatch(/private database diagnostic|unexpected_failure|My account/i)
  expect(transport).toHaveBeenCalledExactlyOnceWith(
    'https://example.invalid/auth/v1/signup', expect.objectContaining({ method: 'POST' }))
})
