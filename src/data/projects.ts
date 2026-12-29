import type { Project } from './schema'

/**
 * Portfolio projects. Edit THIS file to add/update a project.
 * Validated at load time against projectsSchema (see ./index.ts) — a malformed
 * entry fails the build with a clear error instead of shipping broken.
 *
 * Fields:
 * - image: the media registry key and filename prefix for gallery stills. Empty for text-only records.
 * - techStack: technology keys for the project viewer.
 * - liveLink / repoLink: full URL, relative route, or "#".
 */
export const projectsData: Project[] = [
  {
    title: 'Bursawatch',
    year: '2026',
    featured: true,
    subtitle: 'Market briefs for Discord',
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
    subtitle: 'Mobile budgeting and receipts',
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
    references: [
      { label: 'My contributions', href: 'https://github.com/ZoeMohamed/Monara/commits/main/?author=dafandikri' },
    ],
    repoLink: 'https://github.com/ZoeMohamed/Monara',
  },
  {
    title: 'Talk-Active',
    year: '2026',
    featured: true,
    subtitle: 'Pitch and interview rehearsal',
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
    subtitle: 'Invoice tracking and reminders',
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
    references: [
      { label: 'Team write-up', href: 'https://blog.abhipraya.dev/ppl/part-a/teamwork-tools/' },
      { label: 'Deployment notes', href: 'https://blog.abhipraya.dev/ppl/part-b/s2w2-code-review/#mr-109--bluegreen-deployment-erdafa' },
    ],
    repoLink: '#',
  },
  {
    title: 'Boulder Coach',
    year: '2026',
    featured: true,
    subtitle: 'Adaptive training for climbers',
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
    subtitle: 'Interactive personal site',
    context: 'Independent build · Ongoing',
    description:
      'I built this portfolio around my climbing footage and interactive 3D holds. Scroll through the page or tap a hold to set it in motion.',
    image: 'portfolio_project',
    features: [
      'Seven original hold shapes, a rigid-body simulation and a short edit from my phone',
      'Featured projects with keyboard controls and on-demand walkthroughs',
      'Typed project, experience and award records validated with Zod',
      'Self-hosted fonts, lazy-loaded stills and automatically generated structured data',
    ],
    techStack: ['react', 'typescript', 'three', 'cannon-es', 'vitest', 'github'],
    liveLink: 'https://dafandikri.dev',
    liveLabel: 'Open live site',
    references: [{ label: 'Play Jakarta Climb', href: '/#climb' }],
    repoLink: 'https://github.com/dafandikri/portfolio-website',
  },
  {
    title: 'Interbio.id Website',
    year: '2024',
    featured: true,
    subtitle: 'Corporate website redesign',
    context: 'Client redesign · Original version',
    description:
      'I redesigned and relaunched Interbio’s website on WordPress in 2024. The walkthrough preserves my version. Interbio has since launched a new site.',
    image: 'interbio_project',
    features: [
      'Full website redesign and relaunch on WordPress platform',
      'Modern UI with streamlined navigation for enhanced user engagement',
      'ISO 27001 compliance with SSL/TLS security implementation',
      'Modular CMS workflow training for non-technical staff (2x PR efficiency increase)',
    ],
    techStack: ['wordpress', 'figma', 'github'],
    liveLink: 'https://interbio.id',
    liveLabel: 'Current Interbio site',
    repoLink: '#',
  },
  {
    title: 'Agent Harness',
    year: '2026',
    featured: false,
    subtitle: 'Setup for seven coding assistants',
    context: 'Developer tools',
    description: 'I built a Node.js tool to set up seven coding assistants and roll back changes.',
    image: '',
    features: [
      'Tested 50 sequential setups and 20 parallel setups.',
      'Ran 67 automated tests and checked whether they caught deliberate changes across 451 variants.',
    ],
    techStack: ['nodejs'],
    liveLink: '#',
    liveLabel: 'Command-line tool',
    repoLink: 'https://github.com/dafandikri/agent-harness',
  },
  {
    title: 'JagaRaga',
    year: '2025',
    featured: false,
    subtitle: 'Workplace wellness app',
    context: 'HCI course project',
    description:
      'A wellness prototype for students and office workers, shaped by user research and refined through usability testing in Figma.',
    image: '',
    features: [
      'End-to-end HCI cycle implementation with Value Proposition Canvas',
      'Interviews translated into prototype requirements',
      'High-fidelity Figma prototype with iterative usability testing',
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
    subtitle: 'Secure online shoe store',
    context: 'Security engineering course',
    description:
      'An online shoe store built with Django for a secure software development course. The team tested the application against the OWASP Top 10.',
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
    repoLink: 'https://github.com/dafandikri/solemates',
  },
  {
    title: 'GeoBikunAlert',
    year: '2024',
    featured: false,
    subtitle: 'Campus bus arrival alerts',
    context: 'Campus utility',
    description:
      'A notification bot that tracks campus buses at Universitas Indonesia and alerts riders when their bus is within 100 metres.',
    image: '',
    features: [
      'Real-time bus location scraping from bikun.ui.ac.id',
      'GPS coordinate conversion and proximity detection (100m radius)',
      'Email notifications for nearby buses',
    ],
    techStack: ['python', 'javascript', 'github'],
    liveLink: '#',
    liveLabel: 'Unavailable',
    repoLink: 'https://github.com/dafandikri/GeoBikunAlert',
  },
  {
    title: 'DepeFood',
    year: '2024',
    featured: false,
    subtitle: 'Food ordering for customers and restaurants',
    context: 'Software engineering course',
    description:
      'A JavaFX ordering system with separate interfaces for customers and restaurant administrators.',
    image: '',
    features: [
      'JavaFX-based food ordering system',
      'Dual interface design for admins and customers',
      'Restaurant management and order processing features',
    ],
    techStack: ['java', 'github'],
    liveLink: '#',
    liveLabel: 'Unavailable',
    repoLink: 'https://github.com/dafandikri/assignments-23-24/tree/master/assignment4',
  },
]
