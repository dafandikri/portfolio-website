/*
 * Each walkthrough's poster is frame zero of the preview it plays, extracted
 * with ffmpeg. A hand-picked still had to be re-matched by eye every time a
 * recording changed, and any mismatch showed as a visible jump the moment the
 * video started. Taking the poster from the clip itself makes that handoff
 * seamless by construction.
 */
import monaraProjectPoster from '../../assets/img/monara_project_poster.webp'
import siraProjectPoster from '../../assets/img/sira_project_poster.webp'
import boulderProjectPoster from '../../assets/img/boulder_project_poster.webp'
import portfolioProjectPoster from '../../assets/img/portfolio_project_poster.webp'
import interbioProjectPoster from '../../assets/img/interbio_project_poster.webp'
import talkactiveProjectLandscape from '../../assets/img/talkactive_project_landscape.webp'
import bursawatchProjectPoster from '../../assets/img/bursawatch_project_poster.webp'

export type ProjectMedia =
  | { kind: 'image'; src: string; alt: string }
  | {
      kind: 'video'
      src: string
      previewSrc?: string
      detailSrc?: string
      poster?: string
      label: string
      credit?: { name: string; url: string }
    }

/**
 * Media stays separate from portfolio copy so replacing a still with an MP4 or
 * WebM never changes the project schema. Walkthroughs play directly inside the
 * closed paddocks, then mount at their full aspect ratio in the selected record.
 */
const PROJECT_MEDIA: Readonly<Record<string, ProjectMedia>> = {
  bursawatch_project: {
    kind: 'video',
    src: '/bursawatch-launch.mp4',
    previewSrc: '/bursawatch-preview.mp4',
    detailSrc: '/bursawatch-walkthrough.mp4',
    poster: bursawatchProjectPoster,
    label: 'Bursawatch launch: Indonesian market news, analyst plans and operator workspace',
  },
  monara_project: {
    kind: 'video',
    src: '/monara-demo.mp4',
    previewSrc: '/monara-preview.mp4',
    detailSrc: '/monara-demo.mp4',
    poster: monaraProjectPoster,
    label: 'Monara product demo showing transaction review and daily budgets',
    credit: { name: 'Praya', url: 'https://youtu.be/NkF_SbO0Zng' },
  },
  sira_project: {
    kind: 'video',
    src: '/sira-promo-2k-60fps.mp4',
    previewSrc: '/sira-preview.mp4',
    poster: siraProjectPoster,
    label: 'SIRA product walkthrough',
  },
  boulder_project: {
    kind: 'video',
    src: '/boulder-coach-walkthrough.mp4',
    previewSrc: '/boulder-coach-preview.mp4',
    poster: boulderProjectPoster,
    label: 'Boulder Coach complete product walkthrough',
  },
  // A still, not a clip: the walkthrough has not been recorded yet. Swapping
  // this one entry to `kind: 'video'` later changes nothing else.
  talkactive_project: {
    kind: 'image',
    src: talkactiveProjectLandscape,
    alt: 'Talk-Active rehearsal workspace showing a current project, its evaluator rubric and the next practice session',
  },
  portfolio_project: {
    kind: 'video',
    src: '/portfolio-walkthrough.mp4',
    previewSrc: '/portfolio-preview.mp4',
    detailSrc: '/portfolio-walkthrough.mp4',
    poster: portfolioProjectPoster,
    label: 'Personal portfolio website complete walkthrough',
  },
  interbio_project: {
    kind: 'video',
    src: '/interbio-walkthrough.mp4',
    previewSrc: '/interbio-preview.mp4',
    poster: interbioProjectPoster,
    label: 'Archived 2024 Interbio website redesign walkthrough',
  },
}

export function projectMedia(key: string): ProjectMedia | null {
  return PROJECT_MEDIA[key] ?? null
}

const SHORT_TITLES: Readonly<Record<string, string>> = {
  'SIRA — Smart Invoice Reminder AI': 'SIRA',
  'Boulder Coach': 'Boulder Coach',
  'Portfolio Website': 'Portfolio',
  'Interbio.id Website': 'Interbio.id',
  JagaRaga: 'JagaRaga',
  Solemates: 'Solemates',
  GeoBikunAlert: 'GeoBikun',
  DepeFood: 'DepeFood',
}

export function projectCardTitle(title: string): string {
  return SHORT_TITLES[title] ?? title
}
