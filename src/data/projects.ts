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
      'I built the website and editor dashboard for a Discord service that turns Indonesian market news into short, sourced briefs.',
    image: 'bursawatch_project',
    features: [
      { icon: 'search', title: 'Trace a headline', text: 'Each brief pairs the stock price with links to the original reports.' },
      { icon: 'chart', title: 'Follow the trade', text: 'A single Discord thread keeps entry prices, targets and analyst updates together.' },
      { icon: 'sliders', title: 'Fix a missed post', text: 'Editors can see why a post failed and adjust the schedule in the dashboard.' },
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
      'I built the mobile screens where people review receipts and see what they can still spend today. Monara pulls purchases from bank emails, e-wallets and WhatsApp.',
    image: 'monara_project',
    features: [
      { icon: 'receipt', title: 'Review a purchase', text: 'Check the merchant, amount and category before a receipt counts toward the budget.' },
      { icon: 'wallet', title: 'Plan the day', text: 'See what’s left for today based on confirmed spending and weekly or monthly limits.' },
      { icon: 'play', title: 'Try a sample budget', text: 'Explore the demo with sample transactions. No bank connection or account needed.' },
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
      'I led the team that built Talk-Active, a bilingual speech coach. It asks students to defend the weakest part of a practice pitch or interview answer.',
    image: 'talkactive_project',
    features: [
      { icon: 'message', title: 'Check the feedback', text: 'The server checks each assessment against a direct quote from the transcript.' },
      { icon: 'timer', title: 'Handle timeouts', text: 'If the AI times out, the app switches to keyword matching and tells the speaker.' },
      { icon: 'play', title: 'Compare takes', text: 'Speakers can opt into video replay. Guest drafts stay in the browser.' },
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
      'I built payment tracking, an audit trail and risk scoring for NashTa’s finance team. I cut invoice lookup time from 217 ms to 18 ms.',
    image: 'sira_project',
    features: [
      { icon: 'gauge', title: '12 queries down to 1', text: 'SQL aggregation and targeted indexes let the team find invoices faster.' },
      { icon: 'bell', title: 'Daily reminders', text: 'Celery checks for overdue invoices and sends reminders by email, WhatsApp or SMS.' },
      { icon: 'timer', title: 'Fast rollback', text: 'With Docker and Nginx, we could switch back to the previous release in under five seconds.' },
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
      'I built an offline training planner for V4–V6 climbers. It adjusts each session to recent training, performance and how the climber feels that day.',
    image: 'boulder_project',
    features: [
      { icon: 'calendar', title: 'Six weeks of climbs', text: 'Each session includes a warm-up. Lighter days balance out the harder ones.' },
      { icon: 'sliders', title: 'Offline adjustments', text: 'The training rules run in TypeScript, with no network or storage access.' },
      { icon: 'shield', title: 'Safety checks', text: 'Automated tests cover every branch of the safety rules and check module boundaries.' },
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
      'I turned my climbing footage into a portfolio you can play with. Tap a hold to send it tumbling, or try the climbing game at the foot of the page.',
    image: 'portfolio_project',
    features: [
      { icon: 'cube', title: 'Seven hold shapes', text: 'I used a physics simulation to make the holds spin, bounce and fall as you scroll.' },
      { icon: 'play', title: 'On-demand demos', text: 'You can browse by keyboard. The full videos load when you choose to watch.' },
      { icon: 'code', title: 'Built for updates', text: 'The site and its search metadata share one set of records. Zod checks them before release.' },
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
      'I redesigned and relaunched InterBio’s website in 2024. The walkthrough shows the version I built, which InterBio has since replaced.',
    image: 'interbio_project',
    features: [
      { icon: 'sliders', title: 'Simpler navigation', text: 'I reorganized the site and rebuilt its pages in WordPress.' },
      { icon: 'shield', title: 'Independent review', text: 'The relaunched site passed a security test with no critical findings.' },
      { icon: 'message', title: 'Team handover', text: 'I trained the communications team to build pages from reusable content blocks.' },
    ],
    techStack: ['wordpress', 'figma', 'github'],
    liveLink: 'https://interbio.id',
    liveLabel: 'Current InterBio site',
    repoLink: '#',
  },
  {
    title: 'Agent Harness',
    year: '2026',
    featured: false,
    subtitle: 'Setup for seven coding assistants',
    context: 'Command-line tool',
    description:
      'I built a Node.js tool that sets up seven coding assistants and can roll back its changes.',
    image: '',
    features: [
      { icon: 'timer', title: '70 setup runs', text: 'I tested 50 setups in sequence and 20 in parallel.' },
      { icon: 'code', title: '451 variants', text: 'I checked how well 67 automated tests caught deliberate code changes.' },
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
      'A wellness prototype for students and office workers. We used interviews to decide what to build, then refined it in Figma.',
    image: '',
    features: [
      { icon: 'message', title: 'Interviews', text: 'Students and office workers described their wellness needs.' },
      { icon: 'search', title: 'Product scope', text: 'A Value Proposition Canvas connected those needs to potential features.' },
      { icon: 'sliders', title: 'Usability tests', text: 'Feedback from testing shaped the next version of the interactive prototype.' },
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
      'Our team built an online shoe store in Django and tested it against the OWASP Top 10.',
    image: '',
    features: [
      { icon: 'shield', title: 'Security testing', text: 'We checked the app for common web security risks.' },
      { icon: 'code', title: 'Deployment', text: 'We deployed to the faculty’s Kubernetes server and hardened SSH access.' },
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
      'A bot that emails riders at Universitas Indonesia when a campus bus comes within 100 metres.',
    image: '',
    features: [
      { icon: 'search', title: 'Track the bus', text: 'The bot reads live positions from the campus bus website.' },
      { icon: 'pin', title: '100 m radius', text: 'It converts GPS coordinates and checks the distance to the stop.' },
      { icon: 'bell', title: 'Arrival alert', text: 'Riders get an email when the bus enters the area.' },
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
      'A JavaFX ordering system for restaurant staff and their customers.',
    image: '',
    features: [
      { icon: 'receipt', title: 'Place an order', text: 'Customers order food through a dedicated interface.' },
      { icon: 'sliders', title: 'Manage a restaurant', text: 'Restaurant staff have a separate admin view.' },
    ],
    techStack: ['java', 'github'],
    liveLink: '#',
    liveLabel: 'Unavailable',
    repoLink: 'https://github.com/dafandikri/assignments-23-24/tree/master/assignment4',
  },
]
