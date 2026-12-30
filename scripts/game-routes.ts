import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { Plugin, PreviewServer, ViteDevServer } from 'vite'

function gameRoutes(server: ViteDevServer | PreviewServer) {
  // Vercel resolves the study hub's directory index. Let Vite serve that
  // same public file before the missing-page game handles unknown routes.
  server.middlewares.use((req, _res, next) => {
    req.url = req.url?.replace(/^\/datmin\/?(?=\?|$)/, '/datmin/index.html')
    next()
  })
  return () => {
    server.middlewares.use(async (req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next()
      const path = req.url?.split('?')[0] ?? '/'
      if (path === '/climb' || path === '/climb/') {
        req.url = '/404.html'
        return next()
      }
      if (['/', '/index.html', '/404.html'].includes(path) || path.startsWith('/api/')) return next()
      if (!req.headers.accept?.includes('text/html') && /\.[^/]+$/.test(path)) return next()
      try {
        const { root, build } = server.config
        const dev = 'transformIndexHtml' in server
        const page = await readFile(resolve(root, dev ? '.' : build.outDir, '404.html'), 'utf8')
        const html = dev ? await server.transformIndexHtml('/404.html', page, req.originalUrl) : page
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
        res.end(html)
      } catch (error) {
        next(error)
      }
    })
  }
}

export function climbingGame(): Plugin {
  return {
    name: 'climbing-game',
    enforce: 'post',
    configureServer: gameRoutes,
    configurePreviewServer: gameRoutes,
    generateBundle: {
      order: 'post',
      async handler(_, bundle) {
        // Follow just the static game graph. The portfolio, WebGL, videos and
        // API responses stay out of the offline cache.
        const entry = Object.values(bundle).find(item =>
          item.type === 'chunk' && item.facadeModuleId?.endsWith('/404.html'))
        const html = bundle['404.html']
        if (!entry || html?.type !== 'asset') this.error('Missing climbing game entry')
        const files = new Set(['/climb'])
        function visit(file: string) {
          if (files.has('/' + file)) return
          files.add('/' + file)
          const chunk = bundle[file]
          if (chunk?.type !== 'chunk') return
          chunk.imports.forEach(visit)
          chunk.viteMetadata?.importedCss.forEach(visit)
          chunk.viteMetadata?.importedAssets.forEach(visit)
        }
        visit(entry.fileName)
        const revision = createHash('sha256').update(html.source)
        // Public files have stable URLs. Refresh the cache when their contents change.
        for (const path of [
          'fonts/dm-sans.woff2', 'jakarta.svg', 'jakarta-gyms.svg', 'sate.svg', 'bajaj.svg',
          'favicon.svg', 'favicon.ico', 'favicon-16x16.png', 'favicon-32x32.png',
        ]) {
          files.add('/' + path)
          revision.update(await readFile(resolve('public', path)))
        }
        const urls = JSON.stringify([...files])
        const version = revision.update(urls).digest('hex').slice(0, 16)
        const worker = await readFile(resolve('scripts/game-worker.js'), 'utf8')
        this.emitFile({
          type: 'asset',
          fileName: 'game-worker.js',
          source: `const GAME_CACHE = 'ea-climb-${version}'\nconst GAME_FILES = ${urls}\n${worker}`,
        })
      },
    },
  }
}
