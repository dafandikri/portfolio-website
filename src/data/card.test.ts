import { expect, it } from 'vitest'
import { card, contacts } from './index'

it('uses the same public contact details in the profile and contact links', () => {
  expect(contacts).toContainEqual(card.email)
  expect(contacts).toContainEqual(card.linkedin)
  expect(card.email.href).toBe('mailto:' + card.email.label)
  expect(card.linkedin.href).toMatch(/^https:\/\/www\.linkedin\.com\/in\/[\w-]+\/?$/)
  expect(contacts.map(({ href }) => href)).toContain('https://github.com/dafandikri')
})
