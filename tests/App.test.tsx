import { afterEach, expect, it } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import App from '../src/App'

function visit(path: string) {
  window.history.replaceState(null, '', path)
  render(<App />)
}

afterEach(() => {
  cleanup()
  window.history.replaceState(null, '', '/')
})

it('explains the purpose on home even with a query and fragment', () => {
  visit('/?source=test#intro')
  const main = within(screen.getByRole('main'))
  main.getByRole('heading', { level: 1, name: 'AI Use-Case Tracker' })
  main.getByText(/documenting real tasks.*hours AI saves each week/i)
})

it.each(['/', '/missing/page'])('shares the repository footer at %s', path => {
  visit(path)
  screen.getByRole('banner')
  const footer = within(screen.getByRole('contentinfo'))
  const link = footer.getByRole('link', { name: 'AI Use-Case Tracker on GitHub' })
  expect(link.getAttribute('href')).toBe('https://github.com/goranppmk/ai-use-case-tracker')
})

it.each(['/missing/page', '/%3Cb%3Eprobe%3C%2Fb%3E?next=https://example.invalid'])(
  'offers only a fixed home destination in the main region at %s',
  path => {
    visit(path)
    const main = within(screen.getByRole('main'))
    main.getByRole('heading', { name: 'Page not found', level: 1 })
    expect(document.body.textContent).not.toContain('probe')
    expect(main.getAllByRole('link')).toHaveLength(1)
    const home = main.getByRole('link', { name: 'Return home' }).getAttribute('href')
    expect(home).toBe('/')
    cleanup()
    visit(home!)
    screen.getByRole('heading', { name: 'AI Use-Case Tracker' })
  },
)
