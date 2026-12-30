import { expect, it } from 'vitest'
import { experiences } from './index'
import { timeline } from './timeline'

it('shows every experience once, newest first including roles from the same year', () => {
  const ids = Object.values(experiences).flatMap(({ entries }) => entries.map(({ id }) => id))
  expect(timeline.map(({ id }) => id)).toEqual(ids.sort().reverse())
})
