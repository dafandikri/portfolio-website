import { useEffect, useState } from 'react'
import { tap } from './soundEffects'

export default function CopyEmail({ address }: { address: string }) {
  const [copied, setCopied] = useState<{ address: string } | null>(null)
  const done = copied?.address === address

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(null), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(address)
    } catch {
      setCopied(null)
      window.prompt('Copy email address', address)
      return
    }
    setCopied({ address })
    tap()
  }

  return (
    <span className="email">
      <button type="button" onClick={copy} aria-label={`Copy email address ${address}`} title="Copy email address">
        <span>{address}</span>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {done ? <path d="m4 12 5 5L20 6" strokeWidth="3" /> : (
            <path d="M8 10a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2zM4 16H3V3h13v1" />
          )}
        </svg>
      </button>
      <span role="status" className="visually-hidden">{done && 'Email copied'}</span>
    </span>
  )
}
