import type { Contact } from './schema'

export const resumeUrl = '/cv-erdafa-andikri-portfolio-2026-08-22.pdf'

export const email: Contact = {
  role: 'Email',
  label: 'dafandikri@gmail.com',
  href: 'mailto:dafandikri@gmail.com',
  external: false,
}

export const linkedin: Contact = {
  role: 'LinkedIn',
  label: 'linkedin.com/in/dafandikri',
  href: 'https://www.linkedin.com/in/dafandikri/',
  external: true,
}

export const contact: readonly Contact[] = [
  email,
  linkedin,
  {
    role: 'GitHub',
    label: 'github.com/dafandikri',
    href: 'https://github.com/dafandikri',
    external: true,
  },
  {
    role: 'Resume',
    label: 'Curriculum vitae (PDF)',
    href: resumeUrl,
    external: false,
  },
]
