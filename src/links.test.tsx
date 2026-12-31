import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from './App'
import { stubIntersectionObserver, stubMatchMedia } from './test/setup'

beforeEach(() => {
  stubIntersectionObserver()
  stubMatchMedia(false)
})

afterEach(() => {
  window.history.replaceState(null, '', '/')
  vi.unstubAllGlobals()
})

function visit(hash: string) {
  window.history.replaceState(null, '', '/' + hash)
  render(<App />)
}

it('opens Monara directly on a fresh visit', () => {
  visit('#projects/monara')
  expect(screen.getByRole('dialog', { name: 'Monara' })).toBeVisible()
  expect(document.querySelector('[aria-label^="Copy link"]')).toBeNull()
})

it('puts each selected role and award in the address bar', async () => {
  const user = userEvent.setup()
  visit('#experience')
  await user.click(screen.getByText('Solution Engineer Intern'))
  expect(location.hash).toBe('#experience/interbio-2026')
  const award = screen.getByRole('heading', { name: 'Best Presentation' }).closest('article')!
  await user.click(within(award).getByRole('button', { name: 'Details' }))
  expect(location.hash).toBe('#awards/best-presentation')
  expect(screen.getByRole('link', { name: 'Ideaton Battle T-Fest' })).toHaveAttribute('href', '#awards/ideaton-battle-t-fest')
  expect(screen.getByRole('link', { name: 'Play the climbing game' })).toHaveAttribute('href', '#climb')
})

it('reveals the extra projects behind a linked JagaRaga dialog', () => {
  visit('#projects/jagaraga')
  expect(screen.getByRole('dialog', { name: 'JagaRaga' })).toBeVisible()
  const work = screen.getByRole('region', { name: 'Selected work' })
  expect(within(work).getByText('JagaRaga').closest('details')).toHaveAttribute('open')
})

it.each([
  ['#awards/favorite-finalist', 'Favorite Finalist', 'Daffa Abhipraya Putra'],
  ['#awards/best-presentation', 'Best Presentation', 'Sultan Ibnu Mansiz'],
])('reveals the team for %s', (hash, title, member) => {
  visit(hash)
  const award = within(screen.getByRole('heading', { name: title }).closest('article')!)
  expect(award.getByRole('button', { name: 'Details' })).toHaveAttribute('aria-expanded', 'true')
  expect(award.getByRole('link', { name: member })).toBeVisible()
})

it('distinguishes the 2026 InterBio role from the 2024 internship', () => {
  visit('#experience/interbio-2026')
  const experience = screen.getByRole('region', { name: 'Experience' })
  const open = experience.querySelectorAll('details[open]')
  expect(open).toHaveLength(1)
  expect(open[0]).toHaveTextContent('Solution Engineer Intern')
  expect(open[0]).toHaveTextContent('Report refresh time')
  expect(open[0]).toHaveTextContent('≈3 min')
})

it('connects the biography and the 2024 role to their in-page projects', async () => {
  const user = userEvent.setup()
  visit('#experience/interbio-2024')
  const bio = within(screen.getByRole('region', { name: 'About' }))
  expect(bio.getByRole('link', { name: 'InterBio' })).toHaveAttribute('href', '#experience/interbio-2026')
  await user.click(screen.getByRole('button', { name: 'View my redesign' }))
  expect(screen.getByRole('dialog', { name: 'Interbio.id Website' })).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Close project' }))
  await user.click(bio.getByRole('button', { name: 'Boulder Coach' }))
  expect(screen.getByRole('dialog', { name: 'Boulder Coach' })).toBeVisible()
})

it('scrolls to the game and loads the wall without waiting for an intersection at #climb', async () => {
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
  const scroll = vi.fn()
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { value: scroll, configurable: true })
  try {
    visit('#climb')
    const game = screen.getByRole('region', { name: 'Jakarta Climb' })
    expect(scroll.mock.contexts).toContain(game)
    expect(await within(game).findByRole('region', { name: 'Bouldering game' })).toBeVisible()
  } finally {
    Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView')
  }
})

it('restores the project list and Bursawatch dialog with browser Back and Forward', async () => {
  const user = userEvent.setup()
  visit('#projects')
  await user.click(screen.getByRole('button', { name: /^Bursawatch —/ }))
  expect(location.hash).toBe('#projects/bursawatch')
  expect(screen.getByRole('dialog', { name: 'Bursawatch' })).toBeVisible()

  async function navigate(direction: 'back' | 'forward') {
    await act(async () => {
      const changed = new Promise(resolve => window.addEventListener('popstate', resolve, { once: true }))
      window.history[direction]()
      await changed
    })
  }
  await navigate('back')
  expect(location.hash).toBe('#projects')
  expect(screen.queryByRole('dialog')).toBeNull()
  await navigate('forward')
  expect(location.hash).toBe('#projects/bursawatch')
  expect(screen.getByRole('dialog', { name: 'Bursawatch' })).toBeVisible()
})

it('keeps the portfolio usable for an unknown link', async () => {
  const user = userEvent.setup()
  visit('#unknown')
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Erdafa Andikri')
  expect(screen.queryByRole('dialog')).toBeNull()
  await user.click(screen.getByRole('button', { name: /^Monara —/ }))
  expect(screen.getByRole('dialog', { name: 'Monara' })).toBeVisible()
})
