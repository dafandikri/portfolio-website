import type { Experiences } from './schema'

// The YYYY-MM ID determines display order. The date is the actual label shown to visitors.
export const experiencesData: Experiences = {
  '2026': {
    entries: [
      {
        id: '2026-06',
        role: 'Solution Engineer Intern',
        org: 'InterBio',
        date: 'June 2026 - Present',
        description:
          'I moved reporting off the live e-KTP database. A pipeline from MySQL to ClickHouse now refreshes reports in about three minutes, down from four hours.',
        logo: 'totm-technologies',
        company: {
          name: 'InterBio Technologies',
          linkName: 'TOTM Technologies',
          href: 'https://totmtechnologies.com/',
        },
      },
      {
        id: '2026-01',
        role: 'Backend Engineer Intern',
        org: 'Systatum',
        date: 'January 2026 - February 2026',
        description:
          'I built the services behind a web app in Crystal, using the Marten framework.',
        logo: 'systatum',
        company: {
          name: 'Systatum',
          href: 'https://systatum.com/',
        },
      },
    ],
  },
  '2025': {
    entries: [
      {
        id: '2025-07',
        role: 'Software Engineer Intern',
        org: 'Kementrans',
        date: 'July 2025 - August 2025',
        description:
          'Two other interns and I automated training evaluations and certificate delivery with Google Forms, Sheets and Slides. Our scripts made the admin process 75% faster.',
        logo: 'kementrans',
        company: {
          name: 'Kementerian Transmigrasi RI',
          href: 'https://www.transmigrasi.go.id/',
        },
      },
      {
        id: '2025-08',
        role: 'Software Engineer Intern',
        org: 'VICII',
        date: 'August 2025 - September 2025',
        description: 'I turned the design team’s storefront into a working online shop and connected it to Shopify.',
        logo: 'vicii',
        company: {
          name: 'VICII Creative',
          href: 'https://www.viciistudio.com/about',
        },
      },
    ],
  },
  '2024': {
    entries: [
      {
        id: '2024-06',
        role: 'Software Developer Intern',
        org: 'InterBio',
        date: 'June 2024 - August 2024',
        description:
          'I redesigned interbio.id in WordPress and trained the communications team to publish updates. The relaunched site passed an independent security test with no critical findings.',
        logo: 'interbio',
        company: {
          name: 'InterBio Technologies',
          href: 'https://interbio.id',
        },
      },
    ],
  },
  '2023': {
    entries: [
      {
        id: '2023-01',
        role: 'Data Science Mentee',
        org: 'RISTEK UI',
        date: '2023',
        description:
          'A data scientist from Tiket.com mentored me on preparing and managing data for machine learning.',
        logo: 'ristek',
        company: {
          name: 'RISTEK Fasilkom UI',
          href: 'https://ristek.cs.ui.ac.id/',
        },
      },
    ],
  },
}
