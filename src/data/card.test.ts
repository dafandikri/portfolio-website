import { expect, it } from 'vitest'
import { card, contacts } from './index'

it('keeps the email as a plain address and profiles as links', () => {
  expect(card.email).toBe('dafandikri@gmail.com')
  expect(contacts).toContainEqual(card.linkedin)
  expect(card.linkedin.href).toMatch(/^https:\/\/www\.linkedin\.com\/in\/[\w-]+\/?$/)
  expect(contacts.map(({ href }) => href)).toContain('https://github.com/dafandikri')
})
