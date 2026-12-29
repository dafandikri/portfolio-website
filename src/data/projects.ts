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
    subtitle: 'Market news and analyst briefs for Discord',
    context: 'Frontend · Team product',
    description:
      'I designed and built the public site and operator workspace for Bursawatch. It turns Indonesian market news and analyst research into Discord briefs with links to the original sources.',
    image: 'bursawatch_project',
    features: [
      'AI-filtered company, industry and macro news, summarized in Indonesian with original source links and stock-price context',
      'Analyst plans organized into dedicated Discord threads, preserving entries, targets, stop-loss levels and follow-up updates',
      'Next.js operator workspace with source catalogs, typed workflow editors, schedules and run history — plus clear loading states and role-aware controls',
      'Public product site with Signal Fold branding, interactive market examples and a guided source-to-brief walkthrough',
    ],
    techStack: ['nextjs', 'typescript', 'react', 'supabase', 'python', 'fastapi'],
    liveLink: 'https://bursawatch.abhipraya.dev/',
    liveLabel: 'Open Bursawatch',
    repoLink: 'https://github.com/absolutepraya/bursawatch-engine',
  },
  {
    title: 'SIRA — Smart Invoice Reminder AI',
    year: '2025',
    featured: true,
    subtitle: 'Invoice tracking and payment reminders',
    context: 'Team product · In use at NashTa Group',
    description:
      'SIRA predicts which invoices are likely to be paid late and adapts the tone of each reminder. Our team cut invoice tracking latency from 217 ms to 18 ms.',
    image: 'sira_project',
    features: [
      'ML risk engine scores each client LOW/MEDIUM/HIGH and drives tone-adaptive reminders (SOPAN/TEGAS/PERINGATAN) over email, WhatsApp & SMS',
      'FastAPI + Celery/Redis backend running daily scheduled overdue checks, validated end-to-end with Pydantic models',
      'Found and removed N+1 queries through ORM profiling',
      'Three-tier QA gate (SonarQube static analysis, mutation/behavioral, performance) plus OWASP Top 10 hardening and Sentry telemetry',
    ],
    techStack: ['python', 'fastapi', 'react', 'postgresql', 'tailwind', 'gitlab'],
    liveLink: '#',
    liveLabel: 'Private deployment',
    repoLink: '#',
  },
  {
    title: 'Talk-Active',
    year: '2026',
    featured: true,
    subtitle: 'Pitch and interview rehearsal',
    context: 'Team product · Live',
    description:
      'Students rehearse a pitch or interview against a real rubric. Talk-Active quotes their transcript to explain each assessment, then asks a follow-up question about their weakest claim.',
    image: 'talkactive_project',
    features: [
      'Semantic analysis through the Vercel AI Gateway, with every model-proposed verdict rejected server-side unless its supporting quote is found verbatim in the transcript',
      'Visible degradation — a timeout, malformed response or exhausted budget falls back to deterministic cue matching, and the interface names which engine produced each verdict',
      'Rubric → attempt → evidence → grounded judge question → saved session loop, persisted so projects, drafts and history survive a reload',
      'Optional camera-and-microphone replay behind explicit opt-in plus browser dictation; guest workspace data never leaves localStorage',
    ],
    techStack: ['nextjs', 'typescript', 'react', 'postgresql', 'playwright'],
    liveLink: 'https://talk-active-id.vercel.app',
    liveLabel: 'Open live app',
    repoLink: 'https://github.com/dafandikri/talk-active',
  },
  {
    title: 'Boulder Coach',
    year: '2026',
    featured: true,
    subtitle: 'Adaptive training for climbers',
    context: 'Independent product · Live',
    description:
      'Boulder Coach plans daily training for intermediate climbers. It adjusts each session to recent performance, workload and readiness, even when the climber is offline.',
    image: 'boulder_project',
    features: [
      'Offline-first Next.js PWA: ACWR load monitoring, RAMP warm-ups, 6-week waved periodization & a safety-first adaptation engine',
      'Pure-TypeScript domain layer with zero I/O; layering (domain ↛ data ↛ app) enforced automatically by dependency-cruiser',
      'Deterministic 8-step quality gate — strict type-checked ESLint (bans any), 99% type-coverage, per-file 100% branch coverage on safety logic',
      'AI harness with four enforcement tiers (in-loop, pre-commit, pre-push, CI), a safety reviewer and a learning ledger that promotes recurring failures into automated checks',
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
    subtitle: 'A cinema-inspired engineering portfolio',
    context: 'Independent build · Ongoing',
    description:
      'My portfolio pairs a stack of personal photos with a short reel of my engineering work. This walkthrough shows the earlier, scroll-driven edition.',
    image: 'portfolio_project',
    features: [
      'An interactive photo stack and a short film edited from project recordings',
      'Project gallery with a compact archive, keyboard controls and on-demand walkthroughs',
      'Typed project, experience and award records validated with Zod',
      'Self-hosted fonts, lazy-loaded stills and automatically generated structured data',
    ],
    techStack: ['react', 'typescript', 'vitest', 'github'],
    liveLink: 'https://dafandikri.dev',
    liveLabel: 'Open live site',
    repoLink: 'https://github.com/dafandikri/portfolio-website',
  },
  {
    title: 'Interbio.id Website',
    year: '2024 archive',
    featured: true,
    subtitle: 'Corporate website redesign',
    context: 'Client redesign · Archived version',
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
    repoLink: '#',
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
    subtitle: 'Food ordering for customers and restaurants',
    context: 'Software engineering course',
    description:
      'A JavaFX ordering system with separate interfaces for customers and restaurant administrators.',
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
