/**
 * Standalone content validation, run in CI before the build for a fast, clear
 * failure independent of the full Vite build. Importing ../src/data triggers
 * every schema parse; an invalid data file throws and exits non-zero.
 */
import { projects, experiences, techStack, skills, awards, earlierAwards, card, contacts } from '../src/data/index.ts'

const projectCount = projects.length
const experienceYears = Object.keys(experiences).length
const experienceCount = Object.values(experiences).reduce(
  (sum, year) => sum + year.entries.length,
  0,
)
const techCount = techStack.row1.length + techStack.row2.length
const skillCount = skills.length
const awardCount = awards.length + earlierAwards.length
const contactCount = contacts.length

console.log(
  `✓ content valid — card for ${card.name} with ${card.footer.length} footer fields, ` +
    `${projectCount} projects, ${experienceCount} experiences ` +
    `across ${experienceYears} years, ${techCount} tech items, ${skillCount} skills, ` +
    `${awardCount} awards`,
    `${contactCount} contact routes`,
)
