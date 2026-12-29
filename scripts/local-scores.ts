import { mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { Readable } from 'node:stream'
import type { Connect, Plugin } from 'vite'
import { handleScores, maxSubmissions, retentionSeconds, windowSeconds, type Store } from '../api/scores.ts'

// Keep even the local database outside Vite's served project directory.
const localFile = join(homedir(), '.cache', 'dafandikri-portfolio', 'scores.sqlite')

export function localStore(file: string): Store {
  return async (player, action) => {
    // Keep the specifier in a variable so Vitest on Node 22 doesn't hand
    // node:sqlite to Vite's client resolver before Node loads it at runtime.
    const sqlite = 'node:sqlite'
    const { DatabaseSync } = await import(/* @vite-ignore */ sqlite) as typeof import('node:sqlite')
    mkdirSync(dirname(file), { recursive: true, mode: 0o700 })
    const db = new DatabaseSync(file)
    try {
      db.exec(`
        PRAGMA busy_timeout = 1000;
        CREATE TABLE IF NOT EXISTS scores (
          player TEXT PRIMARY KEY, name TEXT, score INTEGER, until INTEGER, posts INTEGER, expires INTEGER
        );
        BEGIN IMMEDIATE;
      `)
      const now = Math.floor(Date.now() / 1000)
      db.prepare('DELETE FROM scores WHERE expires <= ?').run(now)
      if (action.method === 'POST') {
        const change = db.prepare(`
          INSERT INTO scores VALUES (?, ?, ?, ?, 1, ?)
          ON CONFLICT(player) DO UPDATE SET
            name = excluded.name, score = max(score, excluded.score), expires = excluded.expires,
            posts = CASE WHEN until <= ? THEN 1 ELSE posts + 1 END,
            until = CASE WHEN until <= ? THEN excluded.until ELSE until END
          WHERE until <= ? OR posts < ?
        `).run(player, action.name, action.score, now + windowSeconds, now + retentionSeconds, now, now, now, maxSubmissions)
        if (!change.changes) return 'limited'
      } else if (action.method === 'DELETE') {
        db.prepare('DELETE FROM scores WHERE player = ?').run(player)
      }
      const rows = db.prepare(`
        SELECT name, score, player = ? AS mine FROM scores ORDER BY score DESC, player DESC LIMIT 10
      `).all(player)
      const best = db.prepare('SELECT name, score FROM scores WHERE player = ?').get(player)
      db.exec('COMMIT')
      return [rows.map(row => [row.name, row.score, row.mine]), best ? [best.name, best.score] : null]
    } finally {
      db.close()
    }
  }
}

export function scoreMiddleware(file = localFile): Connect.NextHandleFunction {
  const store = localStore(file)
  return async (req, res, next) => {
    if (req.url?.split('?')[0] !== '/api/scores') return next()
    try {
      const protocol = 'encrypted' in req.socket && req.socket.encrypted ? 'https' : 'http'
      const hasBody = !!req.headers['transfer-encoding'] || Number(req.headers['content-length']) > 0
      const init = {
        method: req.method,
        headers: req.headers as Record<string, string>,
        body: req.method === 'POST' || (req.method === 'DELETE' && hasBody)
          ? Readable.toWeb(req) as ReadableStream<Uint8Array> : undefined,
        duplex: 'half',
      }
      const request = new Request(`${protocol}://${req.headers.host}/api/scores`, init)
      const response = await handleScores(request, store)
      res.writeHead(response.status, Object.fromEntries(response.headers))
      res.end(await response.text())
    } catch (error) {
      next(error)
    }
  }
}

export function localScores(): Plugin {
  return {
    name: 'local-scores',
    configureServer(server) { server.middlewares.use(scoreMiddleware()) },
    configurePreviewServer(server) { server.middlewares.use(scoreMiddleware()) },
  }
}
