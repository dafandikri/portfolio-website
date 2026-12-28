import { card } from './card'
import type { Award } from './schema'

/**
 * Awards. Edit THIS file to add a result.
 * Validated at load time against awardsSchema (see ./index.ts), including a
 * check that every `projectTitle` names a real project.
 *
 * This is the only place competition results belong. A project's own entry
 * describes the product and nothing else; an award reaches across to it.
 */
export const awardsData: Award[] = [
  {
    title: 'Favorite Finalist',
    event: 'Jakarta AI Connect',
    host: 'Telkom Indonesia',
    date: '8 December 2026',
    team: 'Bursawatch',
    stage: 'AI Demo Day',
    members: [
      { name: card.name, linkedin: card.linkedin.href ?? undefined },
      { name: 'Daffa Abhipraya Putra', linkedin: 'https://id.linkedin.com/in/daffaabhipraya' },
    ],
    projectTitle: 'Bursawatch',
    story:
      'Daffa and I demoed Bursawatch at Telkom’s Innovation in AIction. It uses AI to turn Indonesian market news into short Discord briefs with links to the original reports. We won the Favorite Finalist award.',
    highlights: ['10 finalists from 274 submissions'],
    recapUrl: 'https://www.vritimes.com/id/articles/b7d3f721-cbcd-11ee-a262-0a58a9feac02/ecd0428b-ed46-4971-94f8-b3605c42dcc6',
    photo: {
      asset: 'bursawatch-favorite-finalist',
      alt: 'The Bursawatch team holding the FINALIS and FAVORIT signs on stage at Jakarta AI Connect',
      caption: 'Bursawatch · Telkom Landmark Tower, Jakarta',
      width: 900,
      height: 1600,
      focusY: 50,
    },
    lesson: {
      title: 'How I revised the pitch',
      body:
        'I rewrote our opening for AI Connect to ask where Indonesian investors could find stock market news they could trust.',
    },
    partner: {
      asset: 'ai-connect',
      label: 'Telkom AI Connect',
      href: 'https://ai-connect.id/',
    },
    productMark: {
      asset: 'bursawatch',
      label: 'Bursawatch',
      href: 'https://bursawatch.abhipraya.dev/',
    },
    presentation: 'static',
  },
  {
    title: 'Best Presentation',
    event: 'RISTEK Hackathon 2026',
    host: 'Fakultas Ilmu Komputer, Universitas Indonesia',
    date: '14 August 2026',
    team: 'Team FAM',
    stage: 'Final pitch',
    members: [
      { name: 'Sultan Ibnu Mansiz', linkedin: 'https://id.linkedin.com/in/sultanibnumansiz' },
      { name: 'Farrel Athalla Muljawan', linkedin: 'https://id.linkedin.com/in/farrel-muljawan-ba8161289' },
      { name: card.name, linkedin: card.linkedin.href ?? undefined },
      { name: 'Ivan Jehuda Angi', linkedin: 'https://id.linkedin.com/in/ivan-jehuda-angi' },
      { name: 'Abhiseka Susanto', linkedin: 'https://id.linkedin.com/in/abhiseka-susanto' },
    ],
    mentor: {
      name: 'I Made Indra Mahaarta',
      linkedin: 'https://id.linkedin.com/in/indramhrt',
      acknowledgment: 'You helped us shape our ideas and build Talk-Active, and that work paid off.',
    },
    projectTitle: 'Talk-Active',
    story:
      'RISTEK is the student tech collective at Fasilkom UI, and its hackathon ends with a live pitch to the judges. Five of us went in as Team FAM against 37 teams, shipped Talk-Active, and came out with Best Presentation.',
    highlights: [
      '6:35 pitch · 2:15 live demo',
      'Production demo · offline fallback included',
    ],
    photo: {
      asset: 'team-fam-best-presentation',
      alt: 'Five members of Team FAM holding the Best Presentation board after the RISTEK Hackathon 2026 finals',
      caption: 'Talk-Active · Team FAM · 14 August 2026',
      width: 720,
      height: 960,
      focusY: 62,
    },
    lesson: {
      title: 'What we missed',
      body:
        'We polished the demo and underprepared the business case: TAM, SAM and SOM. Now the product and the argument for it get built together.',
    },
    partner: {
      asset: 'ristek',
      label: 'RISTEK',
      href: 'https://ristek.cs.ui.ac.id/',
    },
    productMark: {
      asset: 'talk-active',
      label: 'Talk-Active',
      href: 'https://talk-active-id.vercel.app',
    },
    presentation: 'pull-sheet',
  },
  {
    title: 'Tech Wizard Award',
    event: 'PPL x Propensi 2026',
    host: 'Fakultas Ilmu Komputer, Universitas Indonesia',
    date: '4 June 2026',
    team: 'Kelompok C2',
    stage: 'Project exhibition',
    teamSize: 9,
    projectTitle: 'SIRA — Smart Invoice Reminder AI',
    story:
      'PPL is the software engineering project course at Fasilkom UI: one client, one semester, one system you actually have to hand over. Nine of us built SIRA as Kelompok C2 and took the Tech Wizard Award at the exhibition that closes it.',
    highlights: [
      'One semester · one real client',
      'Judged on engineering, not on the pitch',
    ],
    photo: {
      asset: 'team-sira-tech-wizard',
      alt: 'Kelompok C2 holding the Proyek Perangkat Lunak award certificate for SIRA at the PPL x Propensi exhibition',
      caption: 'SIRA · Kelompok C2 · 4 June 2026',
      width: 720,
      height: 960,
    },
    lesson: {
      title: 'What carried it',
      body:
        'The award went to the build, not the demo. A semester of tests, reviews and a clean handover is what a client can keep using after the team leaves.',
    },
    partner: {
      asset: 'nashta-group',
      label: 'NashTa Group',
      href: 'https://nashtagroup.co.id/',
    },
    productMark: {
      asset: 'sira',
      label: 'SIRA',
      href: null,
    },
    presentation: 'static',
  },
]
