import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { formatDistanceToNowStrict } from 'date-fns'
import { useStatusStore, getConnectionState } from '@/store/statusStore'

const STATES = {
  connecting: { label: 'Connecting', long: 'Connecting to market data…', dot: 'bg-slate-400', text: 'text-slate-400', bg: 'bg-slate-500/10', ping: false },
  live:       { label: 'LIVE',       long: 'Live market data',           dot: 'bg-emerald-500', text: 'text-emerald-500', bg: 'bg-emerald-500/10', ping: true },
  stale:      { label: 'DELAYED',    long: 'Market data is delayed',     dot: 'bg-amber-500', text: 'text-amber-500', bg: 'bg-amber-500/10', ping: false },
  offline:    { label: 'OFFLINE',    long: 'Cannot reach market data',   dot: 'bg-rose-500', text: 'text-rose-500', bg: 'bg-rose-500/10', ping: false },
}

/**
 * Connection badge driven by real request results (see statusStore):
 * green LIVE only while recent data loaded successfully.
 */
export default function LiveBadge({ variant = 'compact', className }) {
  const lastSuccessAt = useStatusStore((s) => s.lastSuccessAt)
  const lastErrorAt = useStatusStore((s) => s.lastErrorAt)

  // Re-render every 15 s so "live" turns into "delayed" without a new request
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15_000)
    return () => clearInterval(id)
  }, [])

  const state = getConnectionState({ lastSuccessAt, lastErrorAt }, now)
  const cfg = STATES[state]
  const updated = lastSuccessAt
    ? `Updated ${formatDistanceToNowStrict(lastSuccessAt, { addSuffix: true })}`
    : 'No data loaded yet'

  return (
    <div
      className={clsx('items-center gap-2 rounded-full px-3 py-1.5', cfg.bg, className)}
      title={`${cfg.long}. ${updated}.`}
      role="status"
      aria-label={`${cfg.long}. ${updated}.`}
    >
      <span className="relative flex h-2 w-2">
        {cfg.ping && (
          <span className={clsx('absolute inline-flex h-full w-full animate-ping rounded-full opacity-75', cfg.dot)} />
        )}
        <span className={clsx('relative inline-flex h-2 w-2 rounded-full', cfg.dot)} />
      </span>
      <span className={clsx('text-xs font-semibold', cfg.text)}>
        {variant === 'long' ? cfg.long : cfg.label}
      </span>
    </div>
  )
}
