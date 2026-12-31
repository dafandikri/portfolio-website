import { createHash, randomBytes } from 'node:crypto'
import { z } from 'zod'

const submission = z.strictObject({
  share: z.literal(true),
  name: z.string().trim().normalize().regex(/^[\p{L}\p{N} ._-]{1,16}$/u),
  score: z.int().min(1).max(9999),
})

type Action = { method: 'GET' | 'DELETE' } | ({ method: 'POST' } & z.infer<typeof submission>)
export const maxSubmissions = 6
export const windowSeconds = 60
// Only the browser's edit token has a lifetime. Shared scores have no TTL.
const cookieSeconds = 400 * 24 * 60 * 60

// Both stores return only the fields a visitor can read. A numeric flag
// works the same way in SQLite and Redis Lua (where false becomes null).
const result = z.tuple([
  z.array(z.tuple([z.string(), z.number(), z.literal([0, 1])])).max(10),
  z.tuple([z.string(), z.number()]).nullable(),
])
export type Store = (player: string, action: Action) => Promise<unknown>

// Keep the rate check, best score, nickname and snapshot in one transaction.
// Scores outside the top ten still belong to their owners.
const script = `
local board, names, rate = KEYS[1], KEYS[2], KEYS[3]
local method, id = ARGV[1], ARGV[2]
if method == 'POST' then
  local count = redis.call('INCR', rate)
  if count == 1 then redis.call('EXPIRE', rate, ${windowSeconds}) end
  if count > ${maxSubmissions} then return 'limited' end
  redis.call('ZADD', board, 'GT', ARGV[4], id)
  redis.call('HSET', names, id, ARGV[3])
elseif method == 'DELETE' and id ~= '' then
  redis.call('ZREM', board, id)
  redis.call('HDEL', names, id)
end
local top = redis.call('ZREVRANGE', board, 0, 9, 'WITHSCORES')
local rows = {}
for i = 1, #top, 2 do
  local name = redis.call('HGET', names, top[i])
  rows[#rows + 1] = {name, tonumber(top[i+1]), top[i] == id and 1 or 0}
end
local best = redis.call('ZSCORE', board, id)
return {rows, best and {redis.call('HGET', names, id), tonumber(best)} or false}
`

const redis: Store = async (player, action) => {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token || new URL(url).protocol !== 'https:') throw new Error('Scores unavailable')
  const prefix = 'climb:{404}:'
  const args = action.method === 'POST' ? [action.name, action.score] : []
  const run = async (lua: string, thirdKey: string, ...values: (string | number)[]) => {
    const response = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(['EVAL', lua, 3, prefix + 'best', prefix + 'names', prefix + thirdKey, ...values]),
      redirect: 'error',
      signal: AbortSignal.timeout(3500),
    })
    if (!response.ok) throw new Error('Scores unavailable')
    return (await response.json()).result
  }
  const snapshot = await run(script, 'rate:' + player, action.method, player, ...args)
  if (process.env.VERCEL_ENV === 'production' && action.method === 'GET') {
    // One rollout only. The server chooses the previously verified name/score
    // pair from storage. No request parameter can select an entry to remove.
    const [rows] = result.parse(snapshot)
    const target = rows.find(([name, score]) => createHash('sha256').update(name + ':' + score).digest('hex')
      === '77e3e7d99d5a0a706d4ad8135c91d7777a7250dfbed14b010da0368709ffbfaf')
    if (target) {
      const migrated = await run(`
        local board, names, legacy = KEYS[1], KEYS[2], KEYS[3]
        redis.call('PERSIST', board)
        redis.call('PERSIST', names)
        if redis.call('TTL', board) ~= -1 or redis.call('TTL', names) ~= -1 then return 0 end
        local match
        for _, id in ipairs(redis.call('ZRANGEBYSCORE', board, ARGV[2], ARGV[2])) do
          if redis.call('HGET', names, id) == ARGV[1] then
            if match then return 0 end
            match = id
          end
        end
        if not match or not redis.call('ZSCORE', legacy, match) then return 0 end
        redis.call('ZREM', board, match)
        redis.call('HDEL', names, match)
        redis.call('DEL', legacy)
        return 1
      `, 'expiry', target[0], target[1])
      if (migrated === 1) return run(script, 'rate:' + player, 'GET', player)
    }
  }
  return snapshot
}

const maxBytes = 512

// Serverless adapters can expose a stream even for an empty DELETE. Check
// the bytes, not just the presence of a stream or chunked framing.
async function emptyDeleteBody(request: Request) {
  if (request.bodyUsed) return false
  const reader = request.body?.getReader()
  if (!reader) return true
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<null>(resolve => {
    timer = setTimeout(() => resolve(null), 1000)
  })
  try {
    // A producer can return empty chunks indefinitely without yielding to timers.
    for (let reads = 0; reads < 16; reads++) {
      const chunk = await Promise.race([reader.read(), timeout])
      if (!chunk) return false
      if (chunk.done) return true
      if (chunk.value.byteLength) return false
    }
    return false
  } finally {
    clearTimeout(timer)
    void reader.cancel().catch(() => {})
    reader.releaseLock()
  }
}

async function readSubmission(request: Request) {
  if (request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json') return 415
  if (Number(request.headers.get('content-length')) > maxBytes) return 413
  const reader = request.body?.getReader()
  if (!reader) return 400
  const bytes = Buffer.alloc(maxBytes)
  let size = 0
  while (true) {
    const chunk = await reader.read()
    if (chunk.done) break
    if (size + chunk.value.length > maxBytes) {
      void reader.cancel().catch(() => {})
      return 413
    }
    bytes.set(chunk.value, size)
    size += chunk.value.length
  }
  try {
    return submission.safeParse(JSON.parse(bytes.toString('utf8', 0, size))).data ?? 400
  } catch {
    return 400
  }
}

export async function handleScores(request: Request, store: Store): Promise<Response> {
  const headers = new Headers({ 'Cache-Control': 'private, no-store' })
  const fail = (status: number) => Response.json({ error: status }, { status, headers })
  const { method } = request
  const url = new URL(request.url)
  if (method !== 'GET' && method !== 'POST' && method !== 'DELETE') {
    headers.set('Allow', 'GET, POST, DELETE')
    return fail(405)
  }
  if (method !== 'GET' && request.headers.get('origin') !== url.origin) return fail(403)

  const cookie = request.headers.get('cookie')?.match(/(?:^|;\s*)climber=([a-f0-9]{64})(?:;|$)/)?.[1]
  let session = cookie
  let action: Action
  if (method === 'POST') {
    const input = await readSubmission(request).catch(() => 400 as const)
    if (typeof input === 'number') return fail(input)
    session ??= randomBytes(32).toString('hex')
    action = { method, ...input }
  } else {
    if (Number(request.headers.get('content-length')) > 0) return fail(400)
    if (method === 'GET' && request.headers.has('transfer-encoding')) return fail(400)
    if (method === 'DELETE' && !await emptyDeleteBody(request).catch(() => false)) return fail(400)
    action = { method }
  }

  try {
    const player = session ? createHash('sha256').update(session).digest('hex') : ''
    const raw = await store(player, action)
    if (raw === 'limited') {
      headers.set('Retry-After', String(windowSeconds))
      return fail(429)
    }
    const [rows, best] = result.parse(raw)
    const flags = 'Path=/api/scores; HttpOnly; SameSite=Strict' + (url.protocol === 'https:' ? '; Secure' : '')
    if (session && best && method !== 'DELETE') {
      headers.set('Set-Cookie', `climber=${session}; Max-Age=${cookieSeconds}; ${flags}`)
    }
    if (method === 'DELETE' && cookie) headers.set('Set-Cookie', `climber=; Max-Age=0; ${flags}`)
    return Response.json({
      scores: rows.map(([name, score, mine]) => ({ name, score, mine: mine === 1 })),
      personal: best && { name: best[0], score: best[1] },
    }, { headers })
  } catch {
    return fail(503)
  }
}

export default {
  fetch(request: Request) {
    return handleScores(request, redis)
  },
}
