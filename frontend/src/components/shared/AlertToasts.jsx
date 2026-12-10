import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BellRing, X } from 'lucide-react'
import { useAlertStore, describeAlert } from '@/store/alertStore'

function Toast({ alert, onDismiss }) {
  const onClose = () => onDismiss(alert.id)

  // Auto-hide after 15 s (onDismiss is a stable store action)
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(alert.id), 15_000)
    return () => clearTimeout(timer)
  }, [alert.id, onDismiss])

  return (
    <div
      role="status"
      className="animate-slide-up flex w-80 items-start gap-3 rounded-xl border border-atlas-accent/30 bg-atlas-surface/95 p-4 shadow-2xl backdrop-blur-xl"
    >
      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-atlas-accent/15 text-atlas-accent">
        <BellRing className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-atlas-text">Alert triggered</p>
        <p className="mt-0.5 text-xs text-atlas-sub">{describeAlert(alert)}</p>
        {alert.triggeredPrice != null && (
          <p className="mt-1 font-mono text-xs text-atlas-text">
            Price: ${alert.triggeredPrice.toLocaleString(undefined, { maximumFractionDigits: 6 })}
          </p>
        )}
        <Link
          to={`/coin/${alert.coinId}`}
          onClick={onClose}
          className="mt-2 inline-block text-xs font-medium text-atlas-accent hover:underline"
        >
          View {alert.coinSymbol}
        </Link>
      </div>
      <button onClick={onClose} aria-label="Dismiss" className="text-atlas-sub hover:text-atlas-text">
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}

/** In-app pop-ups for alerts that fired; rendered once in AppLayout. */
export default function AlertToasts() {
  const toasts = useAlertStore((s) => s.pendingToasts)
  const dismiss = useAlertStore((s) => s.dismissToast)

  if (!toasts.length) return null

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-3" aria-live="polite">
      {toasts.map((alert) => (
        <Toast key={alert.id} alert={alert} onDismiss={dismiss} />
      ))}
    </div>
  )
}
