import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import App from '../../src/App'

const submit = vi.hoisted(() => vi.fn())
vi.mock('../../src/auth/client', () => ({
  configurationError: new Error(), unavailable: 'Offline',
  client: async () => ({ current: async () => null, subscribe: () => () => {}, submit }),
}))

afterEach(() => { cleanup(); submit.mockReset() })
async function fill(signup: boolean) {
  history.replaceState(null, '', signup ? '/register' : '/login')
  render(<App />)
  const button = await screen.findByRole('button')
  const set = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
  if (signup) {
    set('Full name', ' Local Example ')
    set('Department', '00000000-0000-4000-8000-000000000001')
  }
  set('Email address', 'a@example.invalid')
  set('Password', ' example ')
  fireEvent.click(button)
  return button
}
it('submits only approved metadata once and clears the password', async () => {
  submit.mockReturnValue(new Promise(() => {}))
  const button = await fill(true)
  fireEvent.click(button)
  expect(submit).toHaveBeenCalledTimes(1)
  expect(submit).toHaveBeenCalledWith({
    email: 'a@example.invalid', password: ' example ',
    registration: { full_name: 'Local Example', department_id: '00000000-0000-4000-8000-000000000001' },
  })
  expect((screen.getByLabelText('Password') as HTMLInputElement).value).toBe('')
  expect(screen.getByRole('status').textContent).toContain('Creating')
})
it.each([true, false])('handles uncertain responses without exposing errors %s', async signup => {
  submit.mockRejectedValue(new Error('private-error'))
  await fill(signup)
  expect((await screen.findByRole('alert')).textContent).toContain('could not be confirmed')
  expect(document.body.textContent).not.toContain('private-error')
  expect(submit).toHaveBeenCalledTimes(1)
})
it.each(['Too many attempts', 'Could not confirm registration', 'Registration returned no session'])(
  'offers a safe response for %s', async message => {
    submit.mockResolvedValue(message)
    await fill(true)
    expect((await screen.findByRole('alert')).textContent).toBe(message)
    expect(submit).toHaveBeenCalledOnce()
  })
