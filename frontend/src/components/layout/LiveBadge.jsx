import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { formatDistanceToNowStrict } from 'date-fns'
import { useStatusStore, getConnectionState } from '@/store/statusStore'

const STATES = {
  connecting: { label: 'CONNECTING', long: 'Connecting to market data', bg: 'bg-white', ping: false },
  live: { label: 'LIVE', long: 'Live market data', bg: 'bg-brut-mint', ping: true },
  stale: { label: 'DELAYED', long: 'Market data is delayed', bg: 'bg-brut-yellow', ping: false },
  offline: { label: 'OFFLINE', long: 'Cannot reach market data', bg: 'bg-brut-pink', ping: false },
}

/**
 * Connection badge driven by real request results (see statusStore):
 * LIVE only while recent data loaded successfully.
 */
export default function LiveBadge({ className }) {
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
    <span
      role="status"
      title={`${cfg.long}. ${updated}.`}
      aria-label={`${cfg.long}. ${updated}.`}
      className={clsx(
        'flex items-center gap-2 border-3 border-ink px-3 py-1.5 font-mono text-xs font-bold',
        cfg.bg,
        className
      )}
    >
      <span className="relative flex h-2.5 w-2.5">
        {cfg.ping && <span className="absolute inline-flex h-full w-full animate-ping bg-ink opacity-60" />}
        <span className="relative inline-flex h-2.5 w-2.5 bg-ink" />
      </span>
      {cfg.label}
    </span>
  )
}
