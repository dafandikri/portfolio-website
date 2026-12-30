import { email, linkedin } from './contact'
import type { Card } from './schema'

export const card: Card = {
  name: 'Erdafa Andikri',
  role: 'Software Engineer',
  affiliation: {
    name: 'Universitas Indonesia',
    detail: 'Majoring in Computer Science',
  },
  email,
  linkedin,
}
