import { z } from 'zod'

// Typed content modules ship to the browser. Build scripts and tests validate
// the same records with these schemas through src/data/index.ts.
const text = z.string().min(1)
const link = z.object({ label: text, href: text })

const feature = z.object({
  icon: z.enum(['search', 'chart', 'sliders', 'receipt', 'wallet', 'play', 'message',
    'timer', 'gauge', 'bell', 'calendar', 'shield', 'cube', 'code', 'pin']),
  title: text,
  text,
})

export const projectSchema = z.object({
  title: text,
  year: text,
  featured: z.boolean(),
  subtitle: text,
  context: text,
  description: text,
  image: z.string(), // Empty for projects without a preview.
  features: z.array(feature).min(1),
  techStack: z.array(text).min(1),
  liveLink: text,
  liveLabel: text,
  repoLink: text,
  references: z.array(link).optional(),
})
export type Project = z.infer<typeof projectSchema>
export const projectsSchema = z.array(projectSchema).min(1)

export const experienceEntrySchema = z.object({
  id: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  role: text,
  org: text.max(14),
  date: text,
  description: text,
  logo: text,
  company: z.object({
    name: text,
    linkName: text.optional(),
    href: z.url(),
  }).optional(),
})

export const experienceYearSchema = z.object({
  entries: z.array(experienceEntrySchema).min(1),
})
export const experiencesSchema = z.record(z.string(), experienceYearSchema)
export type Experiences = z.infer<typeof experiencesSchema>

const namedIcon = z.object({ name: text, icon: text })
export const techStackSchema = z.object({
  row1: z.array(namedIcon).min(1),
  row2: z.array(namedIcon).min(1),
})
export type TechStack = z.infer<typeof techStackSchema>
export const skillsSchema = z.array(namedIcon).min(1)
export type Skill = z.infer<typeof namedIcon>

const contactSchema = link.extend({ role: text, external: z.boolean() })
export type Contact = z.infer<typeof contactSchema>
export const contactsSchema = z.array(contactSchema).min(1)

export const cardSchema = z.object({
  name: text,
  role: text,
  affiliation: z.object({ name: text, detail: text }),
  linkedin: contactSchema,
  email: z.email(),
})
export type Card = z.infer<typeof cardSchema>

const awardBrand = z.object({ asset: text, label: text, href: z.url().nullable() })
const awardPerson = z.object({ name: text, linkedin: z.url().optional() })
export type AwardPerson = z.infer<typeof awardPerson>

const result = z.object({ title: text, event: text, date: text, story: text })
const coverage = link.extend({ href: z.url() })
const earlierAward = result.extend({
  organizers: z.array(awardBrand).min(1),
  coverage,
})
export const earlierAwardsSchema = z.array(earlierAward)
export type EarlierAward = z.infer<typeof earlierAward>

export const awardSchema = result.extend({
  host: text,
  team: text,
  members: z.array(awardPerson).min(1).optional(),
  teamSize: z.number().int().positive().optional(),
  mentor: awardPerson.extend({ acknowledgment: text }).optional(),
  projectTitle: text.nullable(),
  issuer: awardBrand,
  summary: text,
  recapUrl: z.url(),
  recapLabel: text,
  recapEvent: text.optional(),
  coverage: coverage.optional(),
  photo: z.object({
    asset: text,
    alt: text,
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    focusY: z.number().min(0).max(100).optional(),
  }).optional(),
  lesson: z.object({ title: text, body: text }).optional(),
}).refine(
  (award) => award.members !== undefined || award.teamSize !== undefined,
  { message: 'an award needs either named members or a teamSize', path: ['members'] },
)
export type Award = z.infer<typeof awardSchema>
export const awardsSchema = z.array(awardSchema)
