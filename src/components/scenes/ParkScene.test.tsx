import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { stubIntersectionObserver } from '../../test/setup'
import { projectsData } from '../../data/projects'
import ParkScene, { PADDOCK_OPEN_MS, ProjectMediaView } from './ParkScene'

beforeEach(() => {
  vi.useFakeTimers()
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
})

afterEach(() => {
  cleanup()
  document.body.removeAttribute('style')
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const featured = projectsData.filter((project) => project.featured)
const archived = projectsData.filter((project) => !project.featured)

describe('ParkScene', () => {
  it('shows seven complete containment paddocks and a quieter earlier-work archive', () => {
    const { container } = render(<ParkScene />)

    // Pinned rather than implied: the rest of this test derives its counts from
    // featured.length, which would keep passing if a project silently vanished.
    expect(featured).toHaveLength(7)
    expect(archived).toHaveLength(4)
    expect(screen.getByRole('heading', { level: 2, name: 'Projects' })).toBeInTheDocument()
    expect(container.querySelectorAll('.park__containment')).toHaveLength(featured.length)
    expect(container.querySelectorAll('.park__hazard')).toHaveLength(featured.length)
    expect(container.querySelectorAll('.park__fence')).toHaveLength(featured.length)
    expect(container.querySelectorAll('.park__fence i')).toHaveLength(featured.length * 9)
    expect(container.querySelectorAll('.park__pylons i')).toHaveLength(featured.length * 2)
    expect(screen.getAllByText('Secure')).toHaveLength(featured.length)
    expect(screen.getByText('Project 01')).toBeInTheDocument()
    expect(screen.getByText('Project 07')).toBeInTheDocument()
    expect(container).not.toHaveTextContent(/Paddock 0[1-7]/)
    expect(screen.getByText('Archive projects', { exact: false })).toBeInTheDocument()
    archived.forEach((project) => expect(screen.getByText(project.title)).toBeInTheDocument())
  })

  it('dismisses the archive on Escape, moving outside, or leaving the gallery', () => {
    const { rerender } = render(<ParkScene />)
    const summary = screen.getByText('Archive projects', { exact: false })
    const archive = summary.closest('details')!
    const previewToggle = screen.getByRole('button', { name: 'Pause previews' })

    fireEvent.click(summary)
    fireEvent.pointerDown(screen.getByText(archived[0]!.title))
    expect(archive.open).toBe(true)
    fireEvent.keyDown(summary, { key: 'Escape' })
    expect(archive.open).toBe(false)

    fireEvent.click(summary)
    fireEvent.pointerDown(document.body)
    expect(archive.open).toBe(false)

    fireEvent.click(summary)
    previewToggle.focus()
    expect(archive.open).toBe(false)

    fireEvent.click(summary)
    rerender(<ParkScene active={false} />)
    expect(archive.open).toBe(false)
  })

  it('mounts independent logo plaques for every featured product and links every public one', () => {
    const { container } = render(<ParkScene />)
    const paddocks = [...container.querySelectorAll('.park__containment')]

    expect(paddocks).toHaveLength(featured.length)
    expect(container.querySelectorAll('.park__project-logo--paddock')).toHaveLength(featured.length)

    const destinations = new Map([
      ['Bursawatch', 'https://bursawatch.abhipraya.dev/'],
      ['Monara', 'https://monara-finance.vercel.app/demo'],
      ['Boulder Coach', 'https://boulder-coach-gamma.vercel.app'],
      ['Talk-Active', 'https://talk-active-id.vercel.app'],
      ['Erdafa Andikri portfolio', 'https://www.dafandikri.dev'],
      ['Interbio', 'https://interbio.id'],
    ])
    for (const [label, href] of destinations) {
      const link = screen.getByRole('link', { name: `Visit ${label} (opens in a new tab)` })
      expect(link).toHaveAttribute('href', href)
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noreferrer noopener')
      expect(link.closest('.park__containment-unit')).toBeNull()
      expect(link.parentElement?.querySelector('.park__containment-unit')).toBeInTheDocument()
    }

    const siraPlaque = container.querySelector('.park__project-logo--static')
    expect(siraPlaque?.tagName).toBe('SPAN')
    expect(within(siraPlaque as HTMLElement).getByRole('img', { name: 'SIRA logo' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Visit SIRA/i })).toBeNull()
  })

  it('does not open a paddock when its independent product-logo link is activated', () => {
    render(<ParkScene />)
    const link = screen.getByRole('link', {
      name: 'Visit Boulder Coach (opens in a new tab)',
    })

    act(() => link.click())
    act(() => vi.advanceTimersByTime(PADDOCK_OPEN_MS))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('button', { name: /Boulder Coach/i })).toHaveAttribute('aria-busy', 'false')
  })

  it('cancels a pending opening immediately when Escape is pressed', () => {
    render(<ParkScene />)
    const trigger = screen.getByRole('button', { name: 'Monara, project 02' })
    act(() => trigger.click())
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })))
    act(() => vi.advanceTimersByTime(PADDOCK_OPEN_MS))
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('opens the physical paddock before mounting its complete walkthrough', () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    render(<ParkScene />)
    const boulder = featured.find((project) => project.title === 'Boulder Coach')!
    const trigger = screen.getByRole('button', { name: /Boulder Coach/i })
    trigger.querySelector('video')!.currentTime = 6

    act(() => trigger.click())

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('button', { name: /Boulder Coach/i })).toHaveAttribute('aria-busy', 'true')

    act(() => vi.advanceTimersByTime(PADDOCK_OPEN_MS))

    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByRole('heading', { level: 3, name: boulder.title })).toBeInTheDocument()
    const video = within(dialog).getByLabelText('Boulder Coach complete product walkthrough')
    expect(video).toHaveAttribute('src', '/boulder-coach-walkthrough.mp4')
    expect(fetch).not.toHaveBeenCalled()
    act(() => video.dispatchEvent(new Event('loadedmetadata')))
    expect(video).toHaveProperty('currentTime', 6)
    const hdVideo = within(dialog).getByRole('link', { name: 'Open HD walkthrough video in a new tab' })
    expect(hdVideo).toHaveAttribute(
      'href',
      '/boulder-coach-walkthrough.mp4',
    )
    expect(hdVideo).toHaveTextContent('HD video')
    expect(hdVideo.querySelector('.park__media-link-icon')).toHaveAttribute('aria-hidden', 'true')
    expect(within(dialog).getByText(boulder.description)).toBeInTheDocument()
  })

  it('opens the complete Bursawatch launch from the beginning after its short product loop', () => {
    render(<ParkScene />)
    const bursawatch = featured.find((project) => project.title === 'Bursawatch')!
    const trigger = screen.getByRole('button', { name: /Bursawatch, project 01/i })
    const preview = trigger.querySelector('video')!
    preview.currentTime = 7

    act(() => trigger.click())
    act(() => vi.advanceTimersByTime(PADDOCK_OPEN_MS))

    const dialog = screen.getByRole('dialog')
    const video = dialog.querySelector('video')!
    act(() => video.dispatchEvent(new Event('loadedmetadata')))
    expect(video).toHaveAttribute('src', '/bursawatch-walkthrough.mp4')
    expect(video).toHaveAttribute('controls')
    expect(video.currentTime).toBe(0)
    expect(within(dialog).getByText(bursawatch.description)).toBeInTheDocument()
    expect(within(dialog).getByRole('link', { name: 'Open Bursawatch' }))
      .toHaveAttribute('href', 'https://bursawatch.abhipraya.dev/')
    expect(within(dialog).queryByRole('link', { name: 'Source' })).toBeNull()
    expect(within(dialog).getByRole('link', { name: 'Open HD walkthrough video in a new tab' }))
      .toHaveAttribute('href', '/bursawatch-launch.mp4')
  })

  it('opens the complete Monara demo from the start and credits its creator', () => {
    render(<ParkScene />)
    const trigger = screen.getByRole('button', { name: 'Monara, project 02' })
    const preview = trigger.querySelector('video')!
    expect(preview).toHaveAttribute('poster')
    preview.currentTime = 5

    act(() => trigger.click())
    act(() => vi.advanceTimersByTime(PADDOCK_OPEN_MS))

    const dialog = screen.getByRole('dialog', { name: 'Monara' })
    const player = dialog.querySelector('video')!
    act(() => player.dispatchEvent(new Event('loadedmetadata')))
    expect(player.currentTime).toBe(0)
    expect(player).toHaveAttribute('src', '/monara-demo.mp4')
    expect(player).toHaveAttribute('controls')
    expect(within(dialog).getByRole('link', { name: 'Product demo by Praya' }))
      .toHaveAttribute('href', 'https://youtu.be/NkF_SbO0Zng')
    expect(within(dialog).getByRole('link', { name: 'Source' }))
      .toHaveAttribute('href', 'https://github.com/ZoeMohamed/Monara')
    expect(within(dialog).getByRole('link', { name: 'Try Monara' }))
      .toHaveAttribute('href', 'https://monara-finance.vercel.app/demo')
  })

  it('responds when the motion preference changes while viewing the gallery', () => {
    const preference = Object.assign(new EventTarget(), { matches: false })
    vi.stubGlobal('matchMedia', () => preference)
    render(<ParkScene />)
    expect(screen.getByRole('button', { name: 'Pause previews' })).toBeVisible()
    preference.matches = true
    act(() => preference.dispatchEvent(new Event('change')))
    expect(screen.getByRole('button', { name: 'Play previews' })).toBeVisible()
    act(() => screen.getByRole('button', { name: 'Monara, project 02' }).click())
    expect(screen.getByRole('dialog', { name: 'Monara' })).toBeInTheDocument()
  })

  it('allows visitors to pause and restart the preview loops', () => {
    const observers = stubIntersectionObserver()
    render(<ParkScene />)
    const preview = screen.getByRole('button', { name: 'Monara, project 02' }).querySelector('video')!
    act(() => observers.find((observer) => observer.observed.has(preview))!.trigger(preview, true))
    expect(preview).toHaveAttribute('src', '/monara-preview.mp4')
    act(() => screen.getByRole('button', { name: 'Pause previews' }).click())
    expect(preview).not.toHaveAttribute('src')
    act(() => screen.getByRole('button', { name: 'Play previews' }).click())
    expect(preview).toHaveAttribute('src', '/monara-preview.mp4')
  })

  it('opens a focused dossier with outcomes, technology and honest destinations', () => {
    const { container } = render(<ParkScene />)
    const boulder = featured.find((project) => project.title === 'Boulder Coach')!

    act(() => screen.getByRole('button', { name: /Boulder Coach/i }).click())
    act(() => vi.advanceTimersByTime(PADDOCK_OPEN_MS))

    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveFocus()
    expect(within(dialog).getByRole('heading', { level: 3, name: boulder.title })).toBeInTheDocument()
    expect(container.querySelectorAll('.park__features li')).toHaveLength(boulder.features.length)
    const tech = within(dialog).getByRole('list', { name: 'Technology stack' })
    expect(within(tech).getAllByRole('listitem')).toHaveLength(boulder.techStack.length)
    expect(within(tech).getByText('Next.js')).toBeVisible()
    expect(within(dialog).getByRole('region', { name: 'Project notes' })).toHaveAttribute('tabindex', '0')
    expect(within(dialog).getByRole('link', { name: 'Source' })).toHaveAttribute('href', boulder.repoLink)
    expect(within(dialog).getByRole('link', { name: boulder.liveLabel })).toHaveAttribute('href', boulder.liveLink)
    expect(dialog.querySelectorAll(`a[href="${boulder.liveLink}"]`)).toHaveLength(1)
  })

  it('closes the dossier and returns to all paddocks', () => {
    render(<ParkScene />)

    const trigger = screen.getByRole('button', { name: /SIRA/i })
    act(() => trigger.click())
    act(() => vi.advanceTimersByTime(PADDOCK_OPEN_MS))
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByText('Private deployment')).toBeVisible()
    expect(dialog).toHaveAccessibleName('SIRA — Smart Invoice Reminder AI')
    expect(dialog.querySelector('a[href="#"]')).toBeNull()
    act(() => screen.getByRole('button', { name: 'Return to paddocks' }).click())

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('list', { name: 'Featured project paddocks' })).toBeVisible()
    expect(trigger).toHaveFocus()
  })

  it('locks the document at its current position and restores it when the dossier closes', () => {
    vi.spyOn(window, 'scrollX', 'get').mockReturnValue(18)
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(640)
    document.body.style.setProperty('position', 'relative')
    document.body.style.setProperty('top', '3px')
    document.body.style.setProperty('left', '4px')
    document.body.style.setProperty('right', '5px')
    document.body.style.setProperty('width', '82%')
    document.body.style.setProperty('overflow', 'auto', 'important')
    document.body.style.setProperty('overscroll-behavior', 'contain')
    document.body.style.setProperty('padding-right', '7px')
    render(<ParkScene />)

    act(() => screen.getByRole('button', { name: /SIRA/i }).click())
    act(() => vi.advanceTimersByTime(PADDOCK_OPEN_MS))

    expect(document.body.style.position).toBe('fixed')
    expect(document.body.style.top).toBe('-640px')
    expect(document.body.style.left).toBe('-18px')
    expect(document.body.style.right).toBe('0px')
    expect(document.body.style.width).toBe('100%')
    expect(document.body.style.overflow).toBe('hidden')
    expect(document.body.style.overscrollBehavior).toBe('none')

    act(() => screen.getByRole('button', { name: 'Return to paddocks' }).click())

    expect(document.body.style.position).toBe('relative')
    expect(document.body.style.top).toBe('3px')
    expect(document.body.style.left).toBe('4px')
    expect(document.body.style.right).toBe('5px')
    expect(document.body.style.width).toBe('82%')
    expect(document.body.style.overflow).toBe('auto')
    expect(document.body.style.getPropertyPriority('overflow')).toBe('important')
    expect(document.body.style.overscrollBehavior).toBe('contain')
    expect(document.body.style.paddingRight).toBe('7px')
    expect(window.scrollTo).toHaveBeenLastCalledWith(18, 640)
  })

  it('releases the document lock if the scene unmounts with a dossier open', () => {
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(920)
    document.body.style.overflow = 'clip'
    const { unmount } = render(<ParkScene />)

    act(() => screen.getByRole('button', { name: /Boulder Coach/i }).click())
    act(() => vi.advanceTimersByTime(PADDOCK_OPEN_MS))
    expect(document.body.style.position).toBe('fixed')

    unmount()

    expect(document.body.style.position).toBe('')
    expect(document.body.style.top).toBe('')
    expect(document.body.style.overflow).toBe('clip')
    expect(window.scrollTo).toHaveBeenLastCalledWith(0, 920)
  })

  it('keeps keyboard focus inside an open dossier', () => {
    render(<ParkScene />)

    act(() => screen.getByRole('button', { name: /Boulder Coach/i }).click())
    act(() => vi.advanceTimersByTime(PADDOCK_OPEN_MS))

    const dialog = screen.getByRole('dialog')
    const close = within(dialog).getByRole('button', { name: 'Return to paddocks' })
    const source = within(dialog).getByRole('link', { name: 'Source' })
    expect(source.querySelector('.park__source-icon')).toHaveAttribute('aria-hidden', 'true')

    source.focus()
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true })))
    expect(close).toHaveFocus()

    close.focus()
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Tab',
      shiftKey: true,
      bubbles: true,
    })))
    expect(source).toHaveFocus()
  })

  it('closes the dossier when the space outside its container is pressed', () => {
    render(<ParkScene />)

    act(() => screen.getByRole('button', { name: /SIRA/i }).click())
    act(() => vi.advanceTimersByTime(PADDOCK_OPEN_MS))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    act(() => screen.getByRole('button', { name: 'Close project details' }).click())

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('list', { name: 'Featured project paddocks' })).toBeVisible()
  })

  it('supports a muted looping video and adds controls in the dossier', () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
    const { rerender } = render(
      <ProjectMediaView
        media={{ kind: 'video', src: '/test-project.webm', label: 'Test project preview' }}
        mode="preview"
      />,
    )

    const showcaseVideo = screen.getByLabelText('Test project preview') as HTMLVideoElement
    expect(showcaseVideo).toHaveAttribute('autoplay')
    expect(showcaseVideo).toHaveAttribute('loop')
    expect(showcaseVideo).toHaveAttribute('playsinline')
    expect(showcaseVideo).not.toHaveAttribute('controls')
    expect(showcaseVideo.muted).toBe(true)

    rerender(
      <ProjectMediaView
        media={{ kind: 'video', src: '/test-project.webm', label: 'Detailed project preview' }}
        mode="detail"
      />,
    )
    const detailVideo = screen.getByLabelText('Detailed project preview')
    expect(detailVideo).toHaveAttribute('controls')
    expect(detailVideo).toHaveAttribute('controlslist', 'noremoteplayback')
    expect(detailVideo).toHaveAttribute('disablepictureinpicture')
    expect(detailVideo).toHaveAttribute('disableremoteplayback')
    expect(screen.getByRole('button', { name: 'Play project walkthrough' })).toHaveTextContent(
      'Loading walkthrough',
    )

    act(() => detailVideo.dispatchEvent(new Event('canplay')))
    expect(play).toHaveBeenCalled()

    act(() => detailVideo.dispatchEvent(new Event('playing')))
    expect(screen.queryByRole('button', { name: 'Play project walkthrough' })).toBeNull()

    act(() => detailVideo.dispatchEvent(new Event('pause')))
    expect(screen.getByRole('button', { name: 'Play project walkthrough' })).toHaveTextContent(
      'Play walkthrough',
    )
    act(() => detailVideo.dispatchEvent(new Event('canplay')))
    expect(play).toHaveBeenCalledTimes(1)
  })

  it('restarts an automatic paddock preview after it leaves and re-enters view', () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
    const media = { kind: 'video' as const, src: '/test-project.webm', label: 'Returning preview' }
    const { rerender } = render(<ProjectMediaView media={media} active />)

    act(() => screen.getByLabelText('Returning preview').dispatchEvent(new Event('canplay')))
    expect(play).toHaveBeenCalledTimes(1)

    rerender(<ProjectMediaView media={media} active={false} />)
    rerender(<ProjectMediaView media={media} active />)
    act(() => screen.getByLabelText('Returning preview').dispatchEvent(new Event('canplay')))

    expect(play).toHaveBeenCalledTimes(2)
  })

  it('renders a null-media placeholder directly', () => {
    render(<ProjectMediaView media={null} />)
    expect(screen.getByLabelText('Project media not added yet')).toHaveTextContent('Feed unavailable')
  })
})

describe('Kato', () => {
  it('perches on the Talk-Active paddock and no other', () => {
    const { container } = render(<ParkScene />)

    const perches = container.querySelectorAll('.kato')
    expect(perches).toHaveLength(1)

    const host = perches[0]!.closest('.park__containment')
    expect(within(host as HTMLElement).getByText('Talk-Active')).toBeInTheDocument()
  })

  it('stays out of the accessibility tree', () => {
    const { container } = render(<ParkScene />)

    expect(container.querySelector('.kato')).toHaveAttribute('aria-hidden', 'true')
  })

  it('sits after the paddock button, which the pose-swap selector depends on', () => {
    const { container } = render(<ParkScene />)

    const host = container.querySelector('.kato')!.closest('.park__containment')!
    const children = Array.from(host.children).map((child) => child.className)
    expect(children.indexOf('kato')).toBeGreaterThan(
      children.findIndex((name) => name.includes('park__containment-unit')),
    )
  })
})
