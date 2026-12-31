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
          'I built a pipeline from MySQL to ClickHouse so reports could run without querying the live e-KTP database.',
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
          'I built the REST APIs behind a web app using Crystal and the Marten framework.',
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
          'Two other interns and I connected Google Forms, Sheets and Slides to automate training evaluations and certificate delivery.',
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
          'I redesigned interbio.id in WordPress and taught the communications team to publish updates on their own.',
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
