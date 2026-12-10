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
      className="animate-slide-up flex w-80 items-start gap-3 border-3 border-ink bg-brut-yellow p-4 shadow-brut"
    >
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center border-2 border-ink bg-white">
        <BellRing className="h-5 w-5" strokeWidth={2.5} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-bold uppercase">Alert triggered</p>
        <p className="mt-0.5 text-sm font-medium">{describeAlert(alert)}</p>
        {alert.triggeredPrice != null && (
          <p className="mt-1 font-mono text-xs font-bold">
            Price: ${alert.triggeredPrice.toLocaleString(undefined, { maximumFractionDigits: 6 })}
          </p>
        )}
        <Link
          to={`/coin/${alert.coinId}`}
          onClick={onClose}
          className="mt-2 inline-block font-mono text-xs font-bold uppercase underline decoration-2 underline-offset-4"
        >
          View {alert.coinSymbol}
        </Link>
      </div>
      <button type="button" onClick={onClose} aria-label="Dismiss">
        <X className="h-4 w-4" strokeWidth={3} />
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
