import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import VisitorCenterScene, {
  PaddockSurfaceTransition,
  WOLVERINE_EXIT_MS,
} from './VisitorCenterScene'
import { awards } from '../../data'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

async function renderAward(title: string) {
  const user = userEvent.setup()
  const { container } = render(<VisitorCenterScene />)
  const index = awards.findIndex((award) => award.title === title)
  for (let i = 0; i < index; i++) {
    await user.click(screen.getByRole('button', { name: 'Next award' }))
  }
  expect(screen.getByRole('heading', { level: 3, name: title })).toBeInTheDocument()
  return { container, user, award: awards[index]! }
}

function expectExternalLink(link: HTMLElement, href: string) {
  expect(link).toHaveAttribute('href', href)
  expect(link).toHaveAttribute('target', '_blank')
  expect(link).toHaveAttribute('rel', 'noreferrer noopener')
}

describe('VisitorCenterScene', () => {
  it('makes the achievements section explicit', () => {
    render(<VisitorCenterScene />)

    expect(screen.getByRole('heading', { level: 2, name: 'Achievements' })).toBeInTheDocument()
  })

  it('paperizes the real paddock only after two passes cross six physical gouges', () => {
    const { container } = render(
      <div className="gate__project-frame">
        <PaddockSurfaceTransition />
      </div>,
    )

    expect(container.querySelector('.x-archive__curtain')).toBeNull()
    expect(container.querySelector('.x-transition__surface')?.parentElement)
      .toHaveClass('gate__project-frame')
    expect(container.querySelectorAll('.x-transition__scar-field')).toHaveLength(2)
    expect(container.querySelectorAll('[data-gouge]')).toHaveLength(6)
    expect(container.querySelectorAll('[data-halftone]')).toHaveLength(1)

    expect(container.querySelector('.x-transition__strike')).toBeNull()
  })

  it('keeps the award spread inert until the shared camera reaches it', () => {
    const { container } = render(<VisitorCenterScene interactive={false} />)

    expect(container.querySelector('.scene--archive')).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelector('.x-book')).toHaveAttribute('inert')
    expect(container.querySelector('.x-book[inert] .x-book__turn')).toBeInTheDocument()
  })

  it('waits after the open spread becomes readable before Wolverine pops out', () => {
    vi.useFakeTimers()
    const { container } = render(<VisitorCenterScene />)
    const wolverine = container.querySelector('.x-archive__wolverine')

    expect(wolverine).not.toHaveClass('is-visible')
    act(() => vi.advanceTimersByTime(2399))
    expect(wolverine).not.toHaveClass('is-visible')
    act(() => vi.advanceTimersByTime(1))
    expect(wolverine).toHaveClass('is-visible')
    expect(wolverine?.querySelector('img')).toHaveAttribute('src', expect.stringContaining('wolverine-dance.gif'))
  })

  it('returns Wolverine behind the folder before hiding him', () => {
    vi.useFakeTimers()
    const { container, rerender } = render(<VisitorCenterScene />)
    const wolverine = container.querySelector('.x-archive__wolverine')

    act(() => vi.advanceTimersByTime(2400))
    expect(wolverine).toHaveClass('is-visible')

    rerender(<VisitorCenterScene interactive={false} />)
    expect(wolverine).toHaveClass('is-exiting')
    expect(wolverine).not.toHaveClass('is-visible')

    act(() => vi.advanceTimersByTime(WOLVERINE_EXIT_MS - 1))
    expect(wolverine).toHaveClass('is-exiting')
    act(() => vi.advanceTimersByTime(1))
    expect(wolverine).not.toHaveClass('is-exiting')
  })

  it('opens with Bursawatch, its award photo and Telkom’s published result', () => {
    const { container } = render(<VisitorCenterScene />)

    expect(screen.getByRole('heading', { level: 3, name: 'Favorite Finalist' })).toBeInTheDocument()
    expect(container).toHaveTextContent('Telkom Indonesia')
    expect(container).toHaveTextContent('8 December 2026')
    expect(container).toHaveTextContent('Innovation in AIction')
    expect(container).toHaveTextContent('10 finalists from 274 submissions')
    const photo = screen.getByRole('img', { name: /Bursawatch.*FINALIS and FAVORIT/i })
    expect(photo).toHaveAttribute('src', expect.stringContaining('bursawatch-favorite-finalist.webp'))
    expect(photo).toHaveAttribute('width', '900')
    expect(photo).toHaveAttribute('height', '1600')
    expectExternalLink(
      screen.getByRole('link', { name: 'View Bursawatch (opens in a new tab)' }),
      'https://bursawatch.abhipraya.dev/',
    )
    expectExternalLink(
      screen.getByRole('link', { name: /^Read event recap/i }),
      'https://www.vritimes.com/id/articles/b7d3f721-cbcd-11ee-a262-0a58a9feac02/ecd0428b-ed46-4971-94f8-b3605c42dcc6',
    )
    expect(container.querySelector('a[href*=".pdf"]')).toBeNull()
  })

  it('turns one award at a time and announces each result without wrapping at the ends', async () => {
    const user = userEvent.setup()
    const { container } = render(<VisitorCenterScene />)
    const previous = screen.getByRole('button', { name: 'Previous award' })
    const next = screen.getByRole('button', { name: 'Next award' })
    const status = container.querySelector('[aria-live="polite"]')

    expect(previous).toHaveAttribute('aria-disabled', 'true')
    await user.click(previous)
    expect(status).toHaveTextContent('Award 1 of 3: Favorite Finalist')
    await user.click(next)
    expect(status).toHaveTextContent('Award 2 of 3: Best Presentation')
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(1)
    expect(screen.queryByRole('link', { name: /^Read event recap/i })).toBeNull()
    await user.click(next)
    expect(next).toHaveAttribute('aria-disabled', 'true')
    await user.click(next)
    expect(status).toHaveTextContent('Award 3 of 3: Tech Wizard Award')
    await user.click(previous)
    expect(status).toHaveTextContent('Award 2 of 3: Best Presentation')
  })

  it('turns the focused book with the left and right arrow keys', async () => {
    const user = userEvent.setup()
    render(<VisitorCenterScene />)

    screen.getByRole('button', { name: 'Next award' }).focus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('heading', { name: 'Best Presentation' })).toBeInTheDocument()
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('heading', { name: 'Favorite Finalist' })).toBeInTheDocument()
  })

  it('resets an open roster on page changes and lets readers reopen it', async () => {
    const { container, user } = await renderAward('Favorite Finalist')
    const roster = () => container.querySelector('.x-leaf__roster')!
    const toggle = () => user.click(roster().querySelector('summary')!)

    await toggle()
    expect(roster()).toHaveAttribute('open')
    expect(roster()).toHaveTextContent('Erdafa Andikri')
    expect(roster()).toHaveTextContent('Daffa Abhipraya Putra')
    await user.click(screen.getByRole('button', { name: 'Next award' }))
    expect(roster()).not.toHaveAttribute('open')
    expect(roster()).toHaveTextContent('Team FAM')
    await user.click(screen.getByRole('button', { name: 'Previous award' }))
    expect(roster()).not.toHaveAttribute('open')
    await toggle()
    expect(roster()).toHaveAttribute('open')
  })

  it.each([
    ['Favorite Finalist', 'Jakarta AI Connect · AI Demo Day'],
    ['Best Presentation', 'RISTEK Hackathon 2026 · Final pitch'],
    ['Tech Wizard Award', 'PPL x Propensi 2026 · Project exhibition'],
  ])('gives %s a full spread with its event, stage, evidence and facts', async (title, event) => {
    const { container, award } = await renderAward(title)
    const spread = container.querySelector('article.x-book__spread')!
    const verso = spread.querySelector('.x-book__leaf--verso')!
    const recto = spread.querySelector('.x-book__leaf--recto')!

    expect(container.querySelectorAll('.x-book__leaf')).toHaveLength(2)
    expect(verso).toContainElement(screen.getByRole('img', { name: award.photo!.alt }))
    expect(verso).toHaveTextContent(award.photo!.caption)
    expect(recto).toHaveTextContent(event)
    expect(recto).toHaveTextContent(award.story)
    expect(recto).toHaveTextContent(award.lesson!.body)
    for (const highlight of award.highlights) {
      expect(recto.querySelector('.x-leaf__facts')).toHaveTextContent(highlight)
    }
  })

  it.each([
    { title: 'Favorite Finalist', size: 2 },
    { title: 'Best Presentation', size: 5 },
  ])('links the $title team to their LinkedIn profiles', async ({ title, size }) => {
    const { container, user, award } = await renderAward(title)
    const team = container.querySelector<HTMLElement>('.x-leaf__roster')!
    await user.click(team.querySelector('summary')!)

    expect(within(team).getAllByRole('link')).toHaveLength(size)
    for (const { name, linkedin } of award.members!) {
      const link = within(team).getByRole('link', { name: `${name} on LinkedIn (opens in a new tab)` })
      expectExternalLink(link, linkedin!)
    }
  })

  it('closes the roster with Escape and returns focus to the summary', async () => {
    const { container, user } = await renderAward('Favorite Finalist')
    const roster = container.querySelector('details')!
    const summary = roster.querySelector('summary')!
    await user.click(summary)
    roster.querySelector('a')!.focus()
    await user.keyboard('{Escape}')
    expect(roster.open).toBe(false)
    expect(summary).toHaveFocus()
  })

  it('links the mentor in the Best Presentation shoutout', async () => {
    const { award } = await renderAward('Best Presentation')
    const mentor = award.mentor!
    const shoutout = screen.getByText(/Huge shoutout to our mentor/)
    expect(shoutout).toHaveTextContent(mentor.acknowledgment)
    expect(within(shoutout).getByRole('link', { name: /I Made Indra Mahaarta on LinkedIn/ }))
      .toHaveAttribute('href', mentor.linkedin)
  })

  it('counts the nine SIRA team members without offering a roster', async () => {
    const { container } = await renderAward('Tech Wizard Award')

    expect(container).toHaveTextContent(/software engineering project course at Fasilkom UI/)
    expect(container).toHaveTextContent('Kelompok C2 · 9 members')
    expect(container.querySelector('.x-leaf__roster')).toBeNull()
    expect(screen.queryByRole('link', { name: /^Read event recap/i })).toBeNull()
  })

  it('keeps a heading for the landmark without printing one on the folder', () => {
    const { container } = render(<VisitorCenterScene />)

    const heading = screen.getByRole('heading', { level: 2, name: 'Achievements' })
    expect(container.querySelector('.x-archive__header')).toContainElement(heading)
  })

  it('records the RISTEK result and business-model lesson alongside the team photograph', async () => {
    const { container } = await renderAward('Best Presentation')

    const photo = screen.getByRole('img', {
      name: 'Five members of Team FAM holding the Best Presentation board after the RISTEK Hackathon 2026 finals',
    })
    expect(photo).toHaveAttribute('width', '720')
    expect(photo).toHaveAttribute('height', '960')
    expect(container).toHaveTextContent('Talk-Active · Team FAM · 14 August 2026')
    expect(container).toHaveTextContent(/student tech collective at Fasilkom UI/)
    expect(container).toHaveTextContent(/against 37 teams/)
    expect(container).toHaveTextContent(/came out with Best Presentation/)
    expect(screen.getByRole('heading', { level: 4, name: 'What we missed' })).toBeInTheDocument()
    expect(container).toHaveTextContent(/TAM, SAM and SOM/)
    expectExternalLink(
      screen.getByRole('link', { name: 'View Talk-Active (opens in a new tab)' }),
      'https://talk-active-id.vercel.app',
    )
  })

  it.each(awards)('loads the partner and product marks on $title', async ({ title, partner, productMark }) => {
    const { container } = await renderAward(title)

    expect(container.querySelector('.x-brand__label')).toBeNull()
    expect(container.querySelector('.x-brand__external')).toBeNull()
    expect(container.querySelectorAll('.x-brand__mark img')).toHaveLength(2)
    for (const [placement, brand] of [['partner', partner], ['product', productMark]] as const) {
      const mark = container.querySelector<HTMLElement>(`[data-brand-asset="${brand.asset}"]`)
      expect(mark).toHaveAttribute('data-asset-state', 'ready')
      if (!brand.href) continue
      const link = screen.getByRole('link', { name: `Visit ${brand.label} (opens in a new tab)` })
      expect(link).toContainElement(mark)
      expect(link).toHaveClass('x-brand--linked', `x-brand--${placement}`)
      expectExternalLink(link, brand.href)
    }
  })

  it('keeps SIRA as a separate, intentionally non-clickable product mark', async () => {
    const { container } = await renderAward('Tech Wizard Award')

    const sira = container.querySelector('[data-brand-asset="sira"]')?.closest('.x-brand')
    expect(sira).toHaveClass('x-brand--product', 'x-brand--static')
    expect(sira?.tagName).toBe('SPAN')
    expect(within(sira as HTMLElement).getByRole('img', { name: 'SIRA' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Visit SIRA/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /View SIRA/i })).not.toBeInTheDocument()
  })

  it('keeps the RISTEK record still and unfolds Team FAM names on a separate roster slip', async () => {
    const { container } = await renderAward('Best Presentation')

    const record = container.querySelector('[data-paper-reveal="pull-sheet"]')!
    const roster = container.querySelector<HTMLElement>('.x-leaf__roster')!
    const rosterSheet = roster.querySelector('.x-leaf__roster-sheet')
    expect(record).toHaveClass('x-leaf__insert--pull-sheet')
    expect(record.closest('.x-book__leaf')).toHaveClass('x-book__leaf--recto')
    expect(record).toHaveTextContent(/against 37 teams/)
    expect(record).toContainElement(screen.getByRole('heading', { name: 'What we missed' }))
    expect(record.querySelector('.x-leaf__facts')).toBeInTheDocument()
    expect(record.querySelector('.x-leaf__foot')).toBeInTheDocument()
    expect(roster.closest('.x-book__leaf')).toHaveClass('x-book__leaf--verso')
    expect(roster).toHaveTextContent('Team FAM roster')
    expect(roster).toHaveTextContent(/5 team members/i)
    expect(roster).not.toHaveTextContent(/unfold|names/i)
    expect(rosterSheet).toHaveTextContent('RISTEK Hackathon 2026 // Team FAM')
  })

  it('keeps the file cover as scenery the content does not depend on', () => {
    const { container } = render(<VisitorCenterScene />)

    const cover = container.querySelector('.x-book__cover')
    expect(cover).toHaveAttribute('aria-hidden', 'true')
    // The cover swings over the spread. If the record lived inside it, a
    // browser without view() timelines would leave the awards shut in the file.
    expect(cover?.querySelector('.x-book__leaf')).toBeNull()
    expect(container.querySelectorAll('.x-book__leaf').length).toBeGreaterThan(0)
  })

  it('stamps the cover with an original code-native circled X', () => {
    const { container } = render(<VisitorCenterScene />)

    const cover = container.querySelector('.x-book__cover')
    expect(cover).toHaveTextContent('Achievements')
    expect(cover).not.toHaveTextContent('Class X')
    expect(cover?.querySelector('.x-book__mark')).toBeInTheDocument()
    expect(cover?.querySelectorAll('.x-book__mark-ring')).toHaveLength(2)
    expect(cover?.querySelectorAll('.x-book__mark-cross path')).toHaveLength(2)
    expect(cover?.querySelector('.x-book__mark-register')).toBeInTheDocument()
    expect(cover?.querySelectorAll('line')).toHaveLength(0)
  })
})
