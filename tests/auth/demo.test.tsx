import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import AuthForm from '../../src/components/AuthForm'

const submit = vi.hoisted(() => vi.fn())
vi.mock('../../src/auth/AuthProvider', () => ({
  useAuth: () => ({ phase: 'signedOut', submit }),
}))

afterEach(() => { cleanup(); submit.mockReset() })

it('explains shared access and leaves login fields empty', () => {
  render(<AuthForm signup={false} />)
  const block = screen.getByRole('complementary', { name: 'Demo manager' })
  expect(block.textContent).toContain('Shared demo. Anyone using this manager login can read all cases and change reviews. Enter fictional data only.')
  expect(block.textContent).toContain('log out and choose Sign up')
  const values = within(block).getAllByRole('definition')
  expect(values).toHaveLength(2)
  expect(values[0].textContent).toMatch(/^demo\.manager@[^ ]+\.supabase\.co$/)
  expect(values[1].textContent?.length).toBeGreaterThanOrEqual(12)
  for (const label of ['Email address', 'Password']) {
    expect((screen.getByLabelText(label) as HTMLInputElement).value).toBe('')
  }
  expect(submit).not.toHaveBeenCalled()
})

it('keeps manager details off employee registration', () => {
  render(<AuthForm signup />)
  expect(screen.queryByRole('complementary')).toBeNull()
  expect(document.body.textContent).not.toMatch(/demo\.manager@|Demo password/)
  expect(screen.getByLabelText('Full name')).toBeTruthy()
})
