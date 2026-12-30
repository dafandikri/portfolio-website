import { experiencesData } from './experiences'

// Date IDs sort chronologically even when a displayed date only gives the year.
export const timeline = Object.values(experiencesData)
  .flatMap(({ entries }) => entries)
  .sort((a, b) => b.id.localeCompare(a.id))
