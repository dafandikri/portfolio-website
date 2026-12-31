import { useEffect, useState } from 'react'
import { tap } from './soundEffects'
import './CopyLink.css'

export default function CopyLink({ href, label }: { href: string; label: string }) {
  return <CopyButton value={new URL(href, window.location.origin).href} title={`Copy link to ${label}`} />
}

export function CopyEmail({ address }: { address: string }) {
  return <CopyButton value={address} title="Copy email address" email />
}

function CopyButton({ value, title, email }: { value: string; title: string; email?: boolean }) {
  const [copied, setCopied] = useState<{ value: string } | null>(null)
  const done = copied?.value === value

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(null), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      setCopied(null)
      window.prompt(title, value)
      return
    }
    setCopied({ value })
    tap()
  }

  return (
    <span className={email ? 'email' : 'copy-link'}>
      <button type="button" onClick={copy} aria-label={email ? `${title} ${value}` : title} title={title}>
        {email && <span>{value}</span>}
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {done ? <path d="m4 12 5 5L20 6" strokeWidth="3" /> : email ? (
            <path d="M8 10a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2zM4 16H3V3h13v1" />
          ) : (
            <path d="M8 9 5 12a5 5 0 0 0 7 7l3-3M9 8l3-3a5 5 0 0 1 7 7l-3 3M8.5 15.5l7-7" />
          )}
        </svg>
      </button>
      <span role="status" className={email ? 'visually-hidden' : undefined}>
        {done && (email ? 'Email copied' : 'Link copied')}
      </span>
    </span>
  )
}
