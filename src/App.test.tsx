import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { projectsData } from './data/projects'
import { skillsData, techStackData } from './data/skills'
import { timeline } from './data/timeline'
import { contact, resumeUrl } from './data/contact'
import App from './App'
import { stubIntersectionObserver, stubMatchMedia } from './test/setup'

beforeEach(() => {
  stubIntersectionObserver()
  stubMatchMedia(false)
})

afterEach(() => {
  window.history.replaceState(null, '', '/')
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('Portfolio', () => {
  it('shows the introduction and real destinations immediately, without requiring scrolling', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Erdafa Andikri')
    for (const link of within(screen.getByRole('navigation')).getAllByRole('link')) {
      expect(document.querySelector(link.getAttribute('href')!)).toBeInTheDocument()
    }
    for (const route of contact) {
      expect(document.querySelector(`a[href="${route.href}"]`)).toBeInTheDocument()
    }
    expect(document.querySelector('[autoplay], .holds canvas')).toBeNull()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('plays only the front Live Photo in view and returns to its matching still', () => {
    const observers = stubIntersectionObserver()
    render(<App />)
    const album = screen.getByRole('button', { name: 'Next photo' })
    const observer = observers.find(item => item.observed.has(album))!
    act(() => observer.trigger(album, true))
    for (const scene of ['gym', 'park', 'selfie']) {
      const image = within(album).getByRole('img')
      expect(image).toHaveAttribute('src', expect.stringContaining(`about-${scene}.webp`))
      expect(album.querySelectorAll('video')).toHaveLength(1)
      const clip = image.parentElement!.querySelector('video')!
      expect(clip.src).toContain(`about-${scene}.mp4`)
      expect(clip.muted && clip.playsInline && clip.autoplay).toBe(true)
      expect(clip.loop).toBe(false)
      fireEvent.playing(clip)
      expect(clip).toHaveClass('playing')
      fireEvent.ended(clip)
      expect(clip).not.toHaveClass('playing')
      fireEvent.click(album)
    }
    act(() => observer.trigger(album, false))
    expect(album.querySelector('video')).toBeNull()
    expect(within(album).getByRole('img')).toHaveAttribute('src', expect.stringContaining('about-gym.webp'))
  })

  it('lets visitors explore tool names, effects and the game', async () => {
    const user = userEvent.setup()
    render(<App />)
    const tools = screen.getByRole('radiogroup', { name: 'Tools' })
    const react = within(tools).getByRole('radio', { name: 'React' })
    await user.click(react)
    expect(react).toBeChecked()
    const sound = screen.getByRole('button', { name: 'Sound effects' })
    expect(sound).toHaveAttribute('aria-pressed', 'false')
    await user.click(sound)
    expect(sound).toHaveAttribute('aria-pressed', 'true')
    await user.click(sound)
    expect(screen.getByRole('link', { name: 'Play the climbing game' })).toHaveAttribute('href', '#climb')
  })

  it('offers a single résumé and email invitation outside the company rows', async () => {
    const user = userEvent.setup()
    render(<App />)
    const experience = screen.getByRole('region', { name: 'Experience' })
    expect(experience.querySelectorAll(`a[href="${resumeUrl}"]`)).toHaveLength(1)
    expect(within(experience).getByRole('link', { name: 'View résumé' }).closest('article')).toBeNull()
    const address = 'dafandikri@gmail.com'
    const footer = screen.getByRole('contentinfo')
    for (const region of [experience, footer]) {
      const email = within(region).getByRole('button', { name: 'Copy email address ' + address })
      expect(email).toHaveTextContent(address)
      expect(email.closest('a')).toBeNull()
      await user.click(email)
      expect(await navigator.clipboard.readText()).toBe(address)
      expect(within(region).getByText('Email copied')).toHaveAttribute('role', 'status')
    }
    expect(document.querySelector('a[href^="mailto:"]')).toBeNull()
  })

  it('loads the game in the same footer when the section approaches', async () => {
    const watchers = stubIntersectionObserver()
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    render(<App />)
    const footer = within(screen.getByRole('contentinfo'))
    const game = footer.getByRole('region', { name: 'Jakarta Climb' })
    expect(game).toBeEmptyDOMElement()
    const watcher = watchers.find(item => item.observed.has(game))!
    act(() => watcher.trigger(game, true))
    expect(await within(game).findByRole('region', { name: 'Bouldering game' })).toBeVisible()
    expect(footer.getByRole('heading', { name: 'High scores' })).toBeVisible()
    expect(watcher.observed.size).toBe(0)
  })

  it('provides a vector mark for each skill and tool, with arrow-key selection', async () => {
    const user = userEvent.setup()
    render(<App />)
    const skills = screen.getByRole('list', { name: 'Skills' })
    expect(skills.querySelectorAll('svg path[d]')).toHaveLength(skillsData.length)
    const tools = screen.getByRole('radiogroup', { name: 'Tools' })
    const logos = tools.querySelectorAll('img')
    expect(logos).toHaveLength(Object.values(techStackData).flat().length)
    for (const logo of logos) {
      expect(logo).toHaveAttribute('src', expect.stringMatching(/^(data:image\/svg\+xml|.*\.svg($|\?))/))
    }
    const first = within(tools).getByRole('radio', { name: 'TypeScript' })
    first.focus()
    await user.keyboard('{ArrowRight}')
    expect(within(tools).getByRole('radio', { name: 'Next.js' })).toBeChecked()
  })

  it('plays the silent montage only in view and remembers a manual pause', async () => {
    const observers = stubIntersectionObserver()
    const user = userEvent.setup()
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
    const { unmount } = render(<App />)
    const button = screen.getByRole('button', { name: 'Play montage' })
    const video = button.querySelector('video')!
    const observer = observers.find(item => item.observed.has(video))!
    expect(video.muted).toBe(true)
    expect(video.loop).toBe(true)
    expect(video.poster).toContain('portrait.webp')
    expect(video.src).toContain('montage.mp4')
    expect(play).not.toHaveBeenCalled()
    observer.trigger(video, true)
    expect(play).toHaveBeenCalledOnce()
    const paused = vi.spyOn(video, 'paused', 'get').mockReturnValue(false)
    fireEvent.play(video)
    expect(button).toHaveAccessibleName('Pause montage')
    observer.trigger(video, false)
    expect(pause).toHaveBeenCalledOnce()
    observer.trigger(video, true)
    await user.click(button)
    expect(pause).toHaveBeenCalledTimes(2)
    paused.mockReturnValue(true)
    fireEvent.pause(video)
    observer.trigger(video, false)
    observer.trigger(video, true)
    expect(play).toHaveBeenCalledTimes(2)
    button.focus()
    await user.keyboard('{Enter}')
    expect(play).toHaveBeenCalledTimes(3)
    unmount()
    expect(observer.observed.size).toBe(0)
  })

  it('uses stills with reduced motion and allows intentional playback', async () => {
    stubMatchMedia(true)
    const observers = stubIntersectionObserver()
    const user = userEvent.setup()
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
    render(<App />)
    const album = screen.getByRole('button', { name: 'Next photo' })
    act(() => observers.find(item => item.observed.has(album))!.trigger(album, true))
    const first = within(album).getByRole('img')
    await user.click(album)
    expect(within(album).getByRole('img')).not.toBe(first)
    expect(album.querySelector('video')).toBeNull()
    const button = screen.getByRole('button', { name: 'Play montage' })
    const video = button.querySelector('video')!
    observers.find(item => item.observed.has(video))!.trigger(video, true)
    const card = within(screen.getByRole('region', { name: 'Selected work' })).getByText('Bursawatch').closest('button')!
    await user.hover(card)
    expect(card.querySelector('video')).toBeNull()
    expect(play).not.toHaveBeenCalled()
    await user.click(button)
    expect(play).toHaveBeenCalledOnce()
  })

  it('loads a preview on hover and releases it when the pointer leaves', async () => {
    const user = userEvent.setup()
    render(<App />)
    const card = within(screen.getByRole('region', { name: 'Selected work' })).getByText('Bursawatch').closest('button')!
    expect(card.querySelector('video')).toBeNull()
    await user.hover(card)
    const preview = card.querySelector('video')!
    expect(preview.muted).toBe(true)
    expect(preview.src).toContain('bursawatch-preview.mp4')
    fireEvent.playing(preview)
    expect(preview).toHaveClass('playing')
    await user.unhover(card)
    expect(card.querySelector('video')).toBeNull()
  })

  it('opens both featured walkthroughs and text-only archive entries', async () => {
    const user = userEvent.setup()
    render(<App />)
    const work = screen.getByRole('region', { name: 'Selected work' })
    for (const project of projectsData.filter(p => p.featured)) {
      const trigger = within(work).getByText(project.subtitle).closest('button')!
      expect(trigger.querySelector('img')).toHaveAttribute('src')
    }
    await user.click(within(screen.getByRole('region', { name: 'Selected work' })).getByText('Bursawatch'))
    const dialog = screen.getByRole('dialog', { name: 'Bursawatch' })
    expect(within(work).getByRole('button', { name: /^Bursawatch —/ }))
      .toHaveAccessibleDescription('Favorite Finalist at Jakarta AI Connect')
    expect(dialog.querySelector('video')).toHaveAttribute('preload', 'none')
    expect(within(dialog).getByRole('list', { name: 'Project details' })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Close project' }))
    await user.click(screen.getByText('See more projects'))
    await user.click(screen.getByText('JagaRaga'))
    expect(screen.getByRole('dialog', { name: 'JagaRaga' })).toHaveTextContent('Workplace wellness app')
  })

  it('supports legacy section links, team credits and navigation from an award to its project', async () => {
    window.history.replaceState(null, '', '#experience')
    const user = userEvent.setup()
    render(<App />)
    const experience = document.getElementById('experience')!
    const role = within(experience).getAllByText('InterBio')[0]!
    await user.click(role)
    expect(role.closest('details')).toHaveAttribute('open')
    expect(within(experience).getAllByRole('article')).toHaveLength(timeline.length)
    act(() => {
      window.history.replaceState(null, '', '#awards')
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    expect(document.getElementById('awards')).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Tech Wizard Award' })).toBeVisible()
    expect(screen.getByText('Ideaton Battle T-Fest')).toBeVisible()
    const photos = document.querySelectorAll('#awards figure img')
    expect(photos).toHaveLength(3)
    photos.forEach(photo => expect(photo.closest('a')).toBeNull())
    const result = screen.getByRole('heading', { name: 'Favorite Finalist' }).closest('article')!
    expect(within(result).getByRole('link', { name: /Telkom AI Connect/ })).toHaveAttribute('href', expect.stringContaining('vritimes.com'))
    await user.click(within(result).getByText('Details'))
    expect(within(result).getByText('Daffa Abhipraya Putra')).toBeVisible()
    const talk = screen.getByRole('heading', { name: 'Best Presentation' }).closest('article')!
    await user.click(within(talk).getByText('Details'))
    expect(screen.getByRole('link', { name: /I Made Indra/ })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'View Talk-Active' }))
    expect(screen.getByRole('dialog', { name: 'Talk-Active' })).toBeVisible()
  })
})
