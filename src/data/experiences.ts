import type { Experiences } from './schema'

/**
 * Work/learning experiences, grouped by year (newest rendered first).
 * Edit THIS file to add/update an experience. Validated at load time against
 * experiencesSchema (see ./index.ts).
 *
 * - id: stable unique id, conventionally "<year>-<month>" (used for selection).
 * - logo: brand mark in src/assets/organizations.
 */
export const experiencesData: Experiences = {
  '2026': {
    entries: [
      {
        id: '2026-06',
        monthLabel: 'June 2026',
        role: 'Solution Engineer Intern',
        org: 'InterBio',
        date: 'June 2026 - Present',
        description:
          'I moved reporting off the live e-KTP database. A pipeline from MySQL to ClickHouse now refreshes reports in about three minutes, down from four hours.',
        achievements: [
          'Moved reporting off the live database. In local tests, 1,000 events were ready to query in four seconds and summary queries took 129 ms.',
        ],
        logo: 'totm-technologies',
        company: {
          name: 'InterBio Technologies',
          label: 'InterBio',
          linkName: 'TOTM Technologies',
          href: 'https://totmtechnologies.com/',
        },
      },
      {
        id: '2026-01',
        monthLabel: 'January 2026',
        role: 'Backend Engineer Intern',
        org: 'Systatum',
        date: 'January 2026 - February 2026',
        description:
          'I built the services behind a web app in Crystal, using the Marten framework.',
        achievements: [
          'Developed and optimized backend services using Crystal programming language',
        ],
        logo: 'systatum',
        company: {
          name: 'Systatum',
          label: 'Systatum',
          href: 'https://systatum.com/',
        },
      },
    ],
  },
  '2025': {
    entries: [
      {
        id: '2025-07',
        monthLabel: 'July 2025',
        role: 'Software Engineer Intern',
        org: 'Kementrans',
        date: 'July 2025 - August 2025',
        description:
          'Two other interns and I automated training evaluations and certificate delivery with Google Forms, Sheets and Slides. Our scripts made the admin process 75% faster.',
        achievements: [
          'Automated certificate design process using programming skills, increasing output efficiency by 4x and eliminating manual formatting',
          'Built automated evaluation system for training, integrating Google Forms, Sheets, Slides, and Autocrat',
          'Used scripting to auto-organize folders, calculate improvement percentages, and send certificates via email. Leading to 75% faster administrative process',
          'Assisted Strategic Planning Training Team with participant registration and session flow',
          'Supported hundreds of employees in training activities',
        ],
        logo: 'kementrans',
        company: {
          name: 'Kementerian Transmigrasi RI',
          label: 'Kementerian Transmigrasi',
          href: 'https://www.transmigrasi.go.id/',
        },
      },
      {
        id: '2025-08',
        monthLabel: 'August 2025',
        role: 'Software Engineer Intern',
        org: 'VICII',
        date: 'August 2025 - September 2025',
        description: 'I turned the design team’s storefront into a working online shop and connected it to Shopify.',
        achievements: [
          'Collaborated with cross-functional teams (IT, Design, and Marketing) to deliver high-quality e-commerce website integrating with Shopify',
        ],
        logo: 'vicii',
        company: {
          name: 'VICII Creative',
          label: 'VICII',
          href: 'https://www.viciistudio.com/about',
        },
      },
    ],
  },
  '2024': {
    entries: [
      {
        id: '2024-06',
        monthLabel: 'June 2024',
        role: 'Software Developer Intern',
        org: 'InterBio',
        date: 'June 2024 - August 2024',
        description:
          'I redesigned interbio.id in WordPress and trained the communications team to publish updates. The relaunched site passed an independent security test with no critical findings.',
        achievements: [
          'Passed ISO 27001 standards test implementing SSL/TLS best practices',
          'Passed independent penetration test with 0 critical vulnerabilities',
          'Configured modular CMS workflow and trained communications team',
          'Empowered non-technical staff to publish content, resulting in 2x increase in PR efforts',
        ],
        logo: 'interbio',
        company: {
          name: 'InterBio Technologies',
          label: 'InterBio',
          href: 'https://interbio.id',
        },
      },
    ],
  },
  '2023': {
    entries: [
      {
        id: '2023-01',
        monthLabel: '2023',
        role: 'Data Science Mentee',
        org: 'RISTEK UI',
        date: '2023',
        description:
          'A data scientist from Tiket.com mentored me on preparing and managing data for machine learning.',
        achievements: [
          'Gained comprehensive knowledge in data management principles',
          'Learned AI and Machine Learning development applications',
          'Received mentorship from industry expert at Tiket.com',
          'Enhanced technical skills in data science methodologies',
        ],
        logo: 'ristek',
        company: {
          name: 'RISTEK Fasilkom UI',
          label: 'RISTEK',
          href: 'https://ristek.cs.ui.ac.id/',
        },
      },
    ],
  },
}
