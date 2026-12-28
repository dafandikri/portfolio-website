import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Award } from '../../data/schema'
import VisitorCenterScene from './VisitorCenterScene'

// An award may precede its project page and photos. Exercise that state
// independently of the complete, multi-award collection in the live archive.
vi.mock('../../data/awards', () => ({
  awardsData: [{
    title: 'Jury Prize',
    event: 'Campus Hackathon',
    stage: 'Demo day',
    host: 'Universitas Indonesia',
    date: '1 June 2026',
    team: 'Team Blue',
    teamSize: 4,
    projectTitle: null,
    story: 'We presented a new way to explore campus.',
    highlights: ['First public demo'],
    productMark: { asset: 'sira', label: 'Campus map', href: null },
    partner: { asset: 'ristek', label: 'RISTEK', href: 'https://ristek.cs.ui.ac.id/' },
    presentation: 'static',
  }] satisfies Award[],
}))

afterEach(cleanup)

describe('a single award', () => {
  it('omits paging controls and leaves keyboard focus on the active link', async () => {
    const user = userEvent.setup()
    render(<VisitorCenterScene />)

    expect(screen.queryByRole('navigation', { name: 'Award pages' })).toBeNull()
    expect(screen.queryByRole('button', { name: /award/i })).toBeNull()
    const partner = screen.getByRole('link', { name: /Visit RISTEK/ })
    partner.focus()
    await user.keyboard('{ArrowRight}{ArrowLeft}')
    expect(partner).toHaveFocus()
    expect(screen.getByRole('article', { name: 'Jury Prize' })).toBeInTheDocument()
  })

  it('keeps the team and record legible without a photo, roster, lesson or project URL', () => {
    render(<VisitorCenterScene />)
    const record = screen.getByRole('article', { name: 'Jury Prize' })

    expect(record).toHaveTextContent('Team Blue · 4 members')
    expect(record).toHaveTextContent('We presented a new way to explore campus.')
    expect(within(record).getByRole('list', { name: 'Award facts' })).toHaveTextContent('First public demo')
    expect(within(record).queryByRole('figure')).toBeNull()
    expect(within(record).queryByRole('complementary')).toBeNull()
    expect(within(record).getAllByRole('link')).toHaveLength(1)
  })
})
