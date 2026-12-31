import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import './Leaderboard.css'

type Player = { name: string; score: number }
type Board = { scores: (Player & { mine: boolean })[]; personal: Player | null }
type Method = 'GET' | 'POST' | 'DELETE'
type Failure = { method: Method; message: string; entry?: Player; editing?: boolean }

function Trophy() {
  return (
    <svg viewBox="0 0 18 18" width="22" height="22" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="currentColor" d="M4 1h10v1h4v5h-1v2h-2v1h-3v1h-2v2h2v1h2v3H4v-3h2v-1h2v-2H6v-1H3V9H1V7H0V2h4Z" />
      <path fill="#ffc329" d="M5 2h8v5h-1v2h-2v1H8V9H6V7H5zM8 14h2v1h3v1H5v-1h3z" />
      <path fill="#ff8429" d="M12 2h1v5h-1v2h-2v1H8V9h2V8h1V7h1Z" />
      <path fill="#fffaf0" d="M2 4h2v3h1v1H3V7H2zm12 0h2v3h-1v1h-2V7h1zM6 3h1v3H6z" />
    </svg>
  )
}

function holds(score: number) {
  return `${score} ${score === 1 ? 'hold' : 'holds'}`
}

const privacyKey = 'ea.climb.private'
const animals = ['Gecko', 'Otter', 'Panda', 'Koala', 'Falcon', 'Tiger']

function alias() {
  return animals[Math.floor(Math.random() * animals.length)] + '-' + (100 + Math.floor(Math.random() * 900))
}

function sharingEnabled() {
  try { return localStorage.getItem(privacyKey) !== '1' } catch { return true }
}

type Props = {
  /** Personal record, including old and private runs. Only used for display. */
  best: number
  /** A completed climb. Reset to undefined when the next climb starts. */
  result?: number
  /** Show the server-confirmed result at the wall, also on small screens. */
  onFeedback?: (message: string) => void
}

export default function Leaderboard({ best, result, onFeedback }: Props) {
  const id = useId()
  const [anonymous] = useState(alias)
  const [sharing, setSharing] = useState(sharingEnabled)
  const [board, setBoard] = useState<Board | null>(null)
  const [draft, setDraft] = useState<string | null>(null)
  const [error, setError] = useState<Failure | null>(null)
  const [busy, setBusy] = useState<Method | null>(null)
  const [pending, setPending] = useState(0)
  const panel = useRef<HTMLElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const active = useRef(false)
  const lastResult = useRef<number | undefined>(undefined)
  const personal = board?.personal
  const rank = board ? board.scores.findIndex(player => player.mine) + 1 : 0
  const name = personal?.name ?? anonymous
  const nickname = draft?.trim().normalize('NFC')
  const invalid = nickname !== undefined && !/^[\p{L}\p{N} ._-]{1,16}$/u.test(nickname)

  const request = useCallback(async (method: Method, entry?: Player, editing = false) => {
    if (active.current) return
    active.current = true
    setBusy(method)
    if (method !== 'GET') setError(null)
    try {
      const response = await fetch('/api/scores', {
        method,
        cache: 'no-store',
        keepalive: method !== 'GET',
        signal: AbortSignal.timeout(12000),
        ...(entry && {
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...entry, share: true }),
        }),
      })
      if (response.status === 429 && method === 'POST') {
        setError({ method, entry, editing, message: 'Too many updates. Try again in a minute.' })
        return
      }
      if (!response.ok) throw new Error()
      const next: Board = await response.json()
      if (!Array.isArray(next.scores) || (method === 'DELETE' && next.personal) ||
          (method === 'POST' && !next.personal)) throw new Error()
      setBoard(next)
      if (method === 'GET') {
        // A background read must not dismiss a failed save. A lost response
        // can still mean the write reached the server, so check its snapshot.
        setError(previous => {
          if (!previous?.entry) return null
          const saved = next.personal && next.personal.score >= previous.entry.score
          if (previous.editing) return !next.personal || next.personal.name === previous.entry.name ? null : previous
          return saved ? null : previous
        })
      }
      if (editing || !next.personal) setDraft(null)
    } catch {
      if (method === 'GET') setPending(0)
      const message = method === 'GET' ? 'Scores unavailable. You can still play offline.'
        : method === 'DELETE' ? 'Your score may still be public. Retry to remove it.'
        : editing ? 'Couldn’t change your nickname. Try saving again.'
        : 'Couldn’t save your score. Your best is on this device.'
      setError(previous => method === 'GET' && previous && previous.method !== 'GET'
        ? previous : { method, message, entry, editing })
    } finally {
      active.current = false
      setBusy(null)
    }
  }, [])

  useEffect(() => {
    void request('GET')
    // Stop spending reads when a tab sits open on the game overnight.
    const idleAfter = 120000
    let lastActivity = Date.now()
    const refresh = () => {
      if (!document.hidden && navigator.onLine) void request('GET')
    }
    const visible = () => {
      const rect = panel.current?.getBoundingClientRect()
      return rect && rect.top <= window.innerHeight && rect.bottom >= 0
    }
    const wake = () => {
      if (document.hidden) return
      const now = Date.now()
      if (now - lastActivity >= idleAfter) {
        if (!visible()) return
        refresh()
      }
      lastActivity = now
    }
    const timer = setInterval(() => {
      if (Date.now() - lastActivity < idleAfter && visible()) refresh()
    }, 30000)
    window.addEventListener('online', refresh)
    window.addEventListener('pointerdown', wake)
    window.addEventListener('keydown', wake)
    window.addEventListener('scroll', wake, { passive: true })
    document.addEventListener('visibilitychange', wake)
    return () => {
      clearInterval(timer)
      window.removeEventListener('online', refresh)
      window.removeEventListener('pointerdown', wake)
      window.removeEventListener('keydown', wake)
      window.removeEventListener('scroll', wake)
      document.removeEventListener('visibilitychange', wake)
    }
  }, [request])

  function changeSharing(enabled: boolean) {
    setSharing(enabled)
    setDraft(null)
    setPending(0)
    if (board) setError(null)
    try { localStorage.setItem(privacyKey, enabled ? '0' : '1') } catch { /* In-memory preference. */ }
  }

  useEffect(() => {
    function syncPrivacy(event: StorageEvent) {
      if (event.key !== privacyKey) return
      setSharing(event.newValue !== '1')
      setError(previous => previous?.method === 'GET' ? previous : null)
      setPending(0)
      setDraft(null)
    }
    window.addEventListener('storage', syncPrivacy)
    return () => window.removeEventListener('storage', syncPrivacy)
  }, [])

  // An old personal best or a change of preference must never enqueue a score.
  useEffect(() => {
    if (lastResult.current === result) return
    lastResult.current = result
    if (!sharing || !navigator.onLine || !result || !Number.isInteger(result) || result < 1 || result > 9999) return
    if (error) {
      if (!error.entry || error.editing || result <= error.entry.score) return
      setError(null)
    }
    setPending(previous => Math.max(previous, result))
  }, [result, sharing, error])

  // Serialize changes behind the initial GET and any in-flight writes so the
  // nickname is preserved and a late POST cannot silently undo an opt-out.
  useEffect(() => {
    if (!board || busy || active.current) return
    if (!sharing) {
      if (personal && error?.method !== 'DELETE') void request('DELETE')
    } else if (pending && !error) {
      setPending(0)
      if (pending > (personal?.score ?? 0)) void request('POST', { name, score: pending })
    }
  }, [board, busy, error, name, pending, personal, request, sharing])

  // Keep the new score in view without moving the page or taking focus away
  // from the game. A background refresh of an unchanged score leaves it alone.
  useLayoutEffect(() => {
    const scores = list.current
    if (!scores || !rank) return
    const row = scores.querySelector<HTMLElement>('.scores-mine')
    if (!row) return
    const top = row.offsetTop
    const bottom = top + row.offsetHeight
    if (top < scores.scrollTop) scores.scrollTop = top
    else if (bottom > scores.scrollTop + scores.clientHeight) scores.scrollTop = bottom - scores.clientHeight
  }, [rank, personal?.score])

  function resultMessage() {
    if (!result) return ''
    if (!sharing) return 'Private climb'
    if (error?.method === 'POST' && !error.editing) return 'Save failed · Retry'
    if (personal && personal.score >= result) {
      return (rank ? 'Rank #' + rank + ' · Best ' : 'Public best · ') + holds(personal.score)
    }
    if (busy === 'POST' || pending) return 'Saving score…'
    return 'On this device only'
  }
  const feedback = resultMessage()
  useEffect(() => { onFeedback?.(feedback) }, [onFeedback, feedback])

  function scrollScores(direction: number) {
    const scores = list.current
    if (scores) scores.scrollBy({ top: direction * scores.clientHeight })
  }

  function cancelEdit() {
    setDraft(null)
    if (error?.editing) setError(null)
  }

  return (
    <section ref={panel} className="scores-panel" aria-labelledby={id}>
      <div className="scores-header">
        <h3 id={id}><Trophy /> High scores</h3>
        {board && board.scores.length > 4 && <div className="scores-paging">
          {['Higher scores', 'Lower scores'].map((label, i) => (
            <button key={label} aria-label={label} title={label} type="button" onClick={() => scrollScores(i ? 1 : -1)}>
              <svg viewBox="0 0 16 12" width="14" height="12" fill="currentColor" aria-hidden="true">
                <path d="M0 8h2V6h2V4h2V2h4v2h2v2h2v2h2v3h-4V9h-2V7H6v2H4v2H0z" />
              </svg>
            </button>
          ))}
        </div>}
      </div>
      {board?.scores.length ? (
        <ol ref={list} aria-label="Top ten climbers">
          {board.scores.slice(0, 10).map(({ score, name, mine }, index) => (
            <li key={index} className={mine ? 'scores-mine' : undefined}>
              <span aria-hidden="true" className="scores-rank">{index + 1}</span>
              <span><bdi>{name}</bdi>{mine && <small> You</small>}</span>
              <strong>{score}<span className="visually-hidden"> holds</span></strong>
            </li>
          ))}
        </ol>
      ) : (
        <p className="scores-empty">{board ? 'Be the first climber on the board.'
          : error ? 'Your best · ' + holds(best) : 'Loading scores…'}</p>
      )}
      {personal && !rank && (
        <p className="scores-mine scores-personal"><bdi>{personal.name}</bdi> · You <strong>{holds(personal.score)}</strong></p>
      )}
      <div className="scores-settings">
        <label>
          <input type="checkbox" checked={sharing} aria-describedby={id + '-help'}
            onChange={event => changeSharing(event.target.checked)} />
          Public scores
        </label>
        {sharing && personal && draft === null && (
          <button type="button" onClick={() => setDraft(personal.name)}>Edit name</button>
        )}
      </div>
      {sharing && personal && draft !== null && (
        <form onSubmit={event => {
          event.preventDefault()
          if (nickname === personal.name) cancelEdit()
          else if (nickname && !invalid) void request('POST', { name: nickname, score: personal.score }, true)
        }}>
          <input aria-label="Nickname" aria-invalid={invalid} aria-describedby={id + '-help'} autoFocus
            autoComplete="off" autoCapitalize="none" spellCheck={false} value={draft}
            readOnly={busy === 'POST'} onChange={event => setDraft(event.target.value)}
            onKeyDown={event => { if (event.key === 'Escape' && busy !== 'POST') cancelEdit() }} />
          <button type="submit" disabled={!!busy || invalid}>Save</button>
          <button type="button" disabled={busy === 'POST'} onClick={cancelEdit}>Cancel</button>
          {invalid && <p role="alert">Use 1–16 letters, numbers, spaces, dots, underscores or hyphens.</p>}
        </form>
      )}
      <p id={id + '-help'} className="scores-help">
        {sharing ? <>Your best posts as <bdi>{name}</bdi> and stays until removed. Turn this off to remove it. You’ll need this browser’s cookie.</>
          : busy === 'DELETE' ? 'Removing your entry…' : 'New scores stay on this device.'}
      </p>
      {error && <p role="alert">
        {error.message} {!error.editing && <button type="button" disabled={!!busy} onClick={() => {
          if (sharing && error.entry) void request('POST', { name, score: error.entry.score })
          else void request('GET')
        }}>Retry</button>}
      </p>}
    </section>
  )
}
