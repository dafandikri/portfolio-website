import { readFileSync, existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { contacts } from './index'

/**
 * The generated crawler-facing files must point at things that exist.
 *
 * llms.txt once linked a CV that had been renamed. Because vercel.json rewrites
 * every unmatched path to `/`, that dead link answered 200 with the homepage
 * instead of 404, so nothing surfaced it — a model following the link would have
 * read the site's markup as the résumé.
 */
describe('discoverability artifacts', () => {
  const llms = readFileSync('public/llms.txt', 'utf8')
  const html = readFileSync('index.html', 'utf8')
  const manifest = JSON.parse(readFileSync('public/site.webmanifest', 'utf8')) as {
    icons: Array<{ src: string; sizes: string; type: string; purpose: string }>
  }
  const cv = contacts.find((line) => line.href.endsWith('.pdf'))

  it('links a CV that is actually published', () => {
    expect(cv).toBeDefined()
    expect(existsSync(`public${cv!.href}`)).toBe(true)
  })

  it('advertises the same CV in llms.txt and in the structured data', () => {
    expect(llms).toContain(cv!.href)
    expect(html).toContain(cv!.href)
  })

  it('never advertises a path that no longer ships', () => {
    for (const stale of ['cv-erdafa-andikri.pdf', 'cv-erdafa-andikri_.pdf']) {
      expect(existsSync(`public/${stale}`)).toBe(false)
      expect(llms).not.toContain(`/${stale}`)
      expect(html).not.toContain(`/${stale}`)
    }
  })

  it('lists every external contact route as a sameAs identity', () => {
    for (const line of contacts.filter((c) => c.external)) {
      expect(html).toContain(line.href)
      expect(llms).toContain(line.href)
    }
  })

  it('keeps llms.txt generated rather than hand-edited', () => {
    expect(llms).toContain('do not edit by hand')
  })

  it('publishes the current mark in the page, manifest and Apple fallback', () => {
    const game = readFileSync('404.html', 'utf8')
    for (const path of ['/favicon.ico', '/favicon.svg', '/favicon-16x16.png', '/favicon-32x32.png', '/apple-touch-icon.png', '/safari-pinned-tab.svg']) {
      expect(html).toContain(path)
      expect(game).toContain(path)
      expect(existsSync('public' + path)).toBe(true)
    }
    expect(html).toContain('/site.webmanifest')
    expect(html).not.toContain('matrix-v2')
    expect(manifest.icons.map(icon => icon.src)).toEqual(['/favicon.svg', '/ea-icon-192.png', '/ea-icon.png'])
    for (const icon of manifest.icons) expect(existsSync('public' + icon.src)).toBe(true)
  })

  it('ships a vector icon and a 512px square app icon', () => {
    expect(readFileSync('public/favicon.svg', 'utf8')).toContain('viewBox="0 0 64 64"')
    const image = readFileSync('public/ea-icon.png')
    expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual([512, 512])
  })
})
