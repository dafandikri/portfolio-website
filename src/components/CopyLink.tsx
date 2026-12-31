import { useEffect, useState } from 'react'
import { tap } from './soundEffects'
import './CopyLink.css'

export default function CopyLink({ href, label }: { href: string; label: string }) {
  const [copied, setCopied] = useState<{ href: string } | null>(null)
  const title = `Copy link to ${label}`
  const done = copied?.href === href

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(null), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  async function copy() {
    const url = new URL(href, window.location.origin).href
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      setCopied(null)
      window.prompt(title, url)
      return
    }
    setCopied({ href })
    tap()
  }

  return (
    <span className="copy-link">
      <button type="button" onClick={copy} aria-label={title} title={title}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {done ? <path d="m4 12 5 5L20 6" /> : (
            <path d="M8 9 5 12a5 5 0 0 0 7 7l3-3M9 8l3-3a5 5 0 0 1 7 7l-3 3M8.5 15.5l7-7" />
          )}
        </svg>
      </button>
      <span role="status">{done && 'Link copied'}</span>
    </span>
  )
}
