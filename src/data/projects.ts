import type { Project } from './schema'

/**
 * Portfolio projects. Edit THIS file to add/update a project.
 * Validated at load time against projectsSchema (see ./index.ts) — a malformed
 * entry fails the build with a clear error instead of shipping broken.
 *
 * Fields:
 * - image: an asset key resolved via getImage(); "" renders a "Coming Soon" placeholder.
 * - techStack: asset keys resolved via getIcon().
 * - liveLink / repoLink: full URL, relative route, or "#".
 */
export const projectsData: Project[] = [
  {
    title: 'Bursawatch',
    year: '2026',
    featured: true,
    context: 'Frontend · Team product',
    description:
      'I built the website and operator dashboard for Bursawatch, a Discord service that turns Indonesian market news into short briefs. Editors can trace a brief back to the original report or find out why a scheduled post failed.',
    image: 'bursawatch_project',
    features: [
      'Each brief links to its sources and shows the stock price alongside the news.',
      'Analyst plans stay in one Discord thread with entry prices, targets and follow-up notes.',
      'Operators can edit sources, schedule workflows and trace each run in the Next.js dashboard.',
    ],
    techStack: ['nextjs', 'typescript', 'react', 'supabase', 'python', 'fastapi'],
    liveLink: 'https://bursawatch.abhipraya.dev/',
    liveLabel: 'Open Bursawatch',
    repoLink: '#',
  },
  {
    title: 'Monara',
    year: '2026',
    featured: true,
    context: 'Mobile frontend · Team product',
    description:
      'Monara brings bank emails, e-wallet payments and receipts sent over WhatsApp into one spending journal. I built the mobile budget and transaction review screens, where people can check a purchase before it affects their daily budget.',
    image: 'monara_project',
    features: [
      'Review the amount, merchant and category Monara found on a receipt, then confirm or correct it.',
      'See how much is left for today based on confirmed spending and weekly or monthly category budgets.',
      'Try the full flow with sample transactions in the live demo. No bank connection or account required.',
    ],
    techStack: ['nextjs', 'typescript', 'react', 'supabase', 'cloudflare'],
    liveLink: 'https://monara-finance.vercel.app/demo',
    liveLabel: 'Try Monara',
    repoLink: 'https://github.com/ZoeMohamed/Monara',
  },
  {
    title: 'Talk-Active',
    year: '2026',
    featured: true,
    context: 'Team lead · Five people',
    description:
      'I led a team of five building a bilingual speech coach. Students rehearse a pitch or interview against a rubric, then answer a follow-up question about the weakest part of their argument.',
    image: 'talkactive_project',
    features: [
      'The server checks each AI assessment against a direct quote from the transcript before showing it.',
      'If the model times out, the app switches to keyword matching and tells the student which method it used.',
      'Students can opt into video replay and compare practice sessions. Guest drafts stay in the browser.',
    ],
    techStack: ['nextjs', 'typescript', 'react', 'postgresql', 'playwright'],
    liveLink: 'https://talk-active-id.vercel.app',
    liveLabel: 'Open live app',
    repoLink: 'https://github.com/dafandikri/talk-active',
  },
  {
    title: 'SIRA — Smart Invoice Reminder AI',
    year: '2026',
    featured: true,
    context: 'Backend · NashTa Group',
    description:
      'I built payment flows, an audit trail and rule-based risk scoring for a finance team tracking overdue invoices. I cut invoice lookup time from 217 ms to 18 ms.',
    image: 'sira_project',
    features: [
      'SQL aggregation and targeted indexes reduced each lookup from 12 queries to one.',
      'Celery workers check overdue invoices daily and send reminders by email, WhatsApp or SMS.',
      'Blue-green deployment with Docker and Nginx let us roll back in under five seconds.',
    ],
    techStack: ['python', 'fastapi', 'react', 'postgresql', 'tailwind', 'gitlab'],
    liveLink: '#',
    liveLabel: 'Private deployment',
    repoLink: '#',
  },
  {
    title: 'Boulder Coach',
    year: '2026',
    featured: true,
    context: 'Independent product · Live',
    description:
      'I built an offline training planner for V4–V6 climbers. It adjusts the next session using recent training load, performance and how the climber feels that day.',
    image: 'boulder_project',
    features: [
      'The six-week plan includes warm-ups and alternates lighter sessions with harder ones.',
      'Training rules run in TypeScript without network or storage access, so I can test each adjustment in isolation.',
      'Automated checks enforce the module boundaries and exercise every branch of the training safety rules.',
    ],
    techStack: ['nextjs', 'typescript', 'react', 'tailwind', 'playwright', 'vitest'],
    liveLink: 'https://boulder-coach-gamma.vercel.app',
    liveLabel: 'Open live app',
    repoLink: 'https://github.com/dafandikri/boulder-coach',
  },
  {
    title: 'Portfolio Website',
    year: '2025–2026',
    featured: true,
    context: 'Independent build · Ongoing',
    description:
      'I built this portfolio around film props. A business card introduces me, a time machine lets you explore my work history, and a clapperboard holds my contact details.',
    image: 'portfolio_project',
    features: [
      'Direct links to each scene, including the two that share a scrolling stage',
      'Purpose-built 3D, canvas and motion systems with reduced-motion and keyboard-accessible alternatives',
      'Data-validated project and experience content backed by unit, interaction and visual regression checks',
      'Performance-conscious scene splitting, responsive layouts, SEO metadata and social previews',
    ],
    techStack: ['react', 'typescript', 'three.js', 'vitest'],
    liveLink: 'https://www.dafandikri.dev',
    liveLabel: 'Open live site',
    repoLink: 'https://github.com/dafandikri/portfolio-website',
  },
  {
    title: 'Interbio.id Website',
    year: '2024 archive',
    featured: true,
    context: 'Client redesign · 2024 archive',
    description:
      'I redesigned and relaunched the InterBio website in WordPress. The walkthrough shows the version I delivered in 2024. The live link opens the current site.',
    image: 'interbio_project',
    features: [
      'I built reusable page layouts and trained the communications team to publish updates independently.',
      'An independent security test of the relaunched site found no critical issues.',
    ],
    techStack: ['wordpress', 'figma', 'github'],
    liveLink: 'https://interbio.id',
    liveLabel: 'Current Interbio site',
    repoLink: '#',
  },
  {
    title: 'JagaRaga',
    year: '2025',
    featured: false,
    context: 'HCI course project',
    description:
      'A comprehensive health and wellness application designed through an end-to-end HCI cycle. Focused on translating complex health needs of office workers and students into an intuitive digital solution through extensive user research and data-driven design.',
    image: '',
    features: [
      'End-to-end HCI cycle implementation with Value Proposition Canvas',
      '25+ qualitative insights consolidated into actionable design requirements',
      'High-fidelity Figma prototype with iterative usability testing',
      'System Usability Scale improved to 68.67 (Good rating)',
    ],
    techStack: ['figma', 'react', 'javascript'],
    liveLink: '#',
    liveLabel: 'Unavailable',
    repoLink: '#',
  },
  {
    title: 'Solemates',
    year: '2025',
    featured: false,
    context: 'Security engineering course',
    description:
      'A secure Django-based e-commerce website for shoe retail built as part of Security-Driven Software Development course. Implemented OWASP Top 10 principles and secure coding practices, successfully passing independent penetration testing.',
    image: '',
    features: [
      'Django-based e-commerce platform with security focus',
      'OWASP Top 10 security principles implementation',
      'Kubernetes deployment to Fakultas Ilmu Komputer UI server',
      'Secure DevOps practices with SSH configuration and infrastructure hardening',
    ],
    techStack: ['python', 'django', 'docker', 'github'],
    liveLink: '#',
    liveLabel: 'Unavailable',
    repoLink: '#',
  },
  {
    title: 'GeoBikunAlert',
    year: '2024',
    featured: false,
    context: 'Campus utility',
    description:
      "An intelligent notification bot that revolutionizes campus transportation. Automatically tracks Bikun bus locations, converts data to GPS coordinates, and sends proximity alerts via Apple's API, improving commuting efficiency for 3000+ students and professors by 200%.",
    image: '',
    features: [
      'Real-time bus location scraping from bikun.ui.ac.id',
      'GPS coordinate conversion and proximity detection (100m radius)',
      'Apple API integration for seamless notifications',
      '200% improvement in commuting efficiency for 3000+ users',
    ],
    techStack: ['python', 'javascript', 'github'],
    liveLink: '#',
    liveLabel: 'Unavailable',
    repoLink: '#',
  },
  {
    title: 'DepeFood',
    year: '2024',
    featured: false,
    context: 'Software engineering course',
    description:
      'A comprehensive food ordering platform built with JavaFX, featuring dual interfaces for administrators and customers. Streamlined restaurant management for admins while providing seamless ordering experience for customers.',
    image: '',
    features: [
      'JavaFX-based food ordering system',
      'Dual interface design for admins and customers',
      'Restaurant management and order processing features',
      '25% improvement in user satisfaction ratings',
    ],
    techStack: ['java', 'github'],
    liveLink: '#',
    liveLabel: 'Unavailable',
    repoLink: '#',
  },
]
