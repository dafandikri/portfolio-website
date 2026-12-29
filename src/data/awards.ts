import { card } from './card'
import type { Award, EarlierAward } from './schema'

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
    issuer: { asset: 'telkom', label: 'Telkom Indonesia', href: 'https://www.telkom.co.id/' },
    summary: 'Bursawatch was one of 10 finalists selected from 274 entries.',
    recapLabel: 'Official results',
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
    issuer: { asset: 'ristek', label: 'RISTEK Fasilkom UI', href: 'https://ristek.cs.ui.ac.id/' },
    summary: 'I led Team FAM through a live pitch and demo of Talk-Active, our bilingual speech coach.',
    recapLabel: 'Finalist list',
    recapUrl: 'https://cs.ui.ac.id/2026/09/01/ristek-hackaton-2026-build-innovate-impact/',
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
      acknowledgment: 'He helped us decide what to build and how to present it.',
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
        'We rehearsed every click of the demo. Next time I’d give our market estimates just as much attention, especially TAM, SAM and SOM.',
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
    issuer: { asset: 'fasilkom', label: 'Fasilkom UI', href: 'https://cs.ui.ac.id/' },
    summary: 'Our team won for SIRA, a system that helps finance teams follow up on overdue invoices.',
    recapLabel: 'Official results',
    coverage: {
      label: 'Daffa’s review of my deployment work',
      href: 'https://blog.abhipraya.dev/ppl/part-b/s2w2-code-review/#mr-109--bluegreen-deployment-erdafa',
    },
    recapUrl: 'https://cs.ui.ac.id/2026/06/22/ppl-x-propensi-exhibition-2026-from-academic-projects-to-real-world-impact/',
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
        'NashTa Group needed to keep SIRA running after the semester ended. We spent the handover on tests, code reviews and deployment instructions.',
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

// Résumé results without a project page or a complete team roster.
export const earlierAwards: EarlierAward[] = [
  {
    title: '1st Place',
    event: 'Ideaton Battle T-Fest',
    date: '2022',
    story: 'Technology business proposal and pitch.',
    organizers: [
      { asset: 'agate', label: 'Agate', href: 'https://agate.id/' },
      { asset: 'botnar', label: 'Fondation Botnar', href: 'https://www.fondationbotnar.org/' },
    ],
    coverage: {
      label: 'Event coverage',
      href: 'https://fliphtml5.com/ccsjy/lrje/Majalah_Al_Azhar_Edisi_320_-_HAMKA%2C_Islam_dan_Pancasila/27/',
    },
  },
]
