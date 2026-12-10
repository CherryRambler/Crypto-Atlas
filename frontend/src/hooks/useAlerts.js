import { useEffect } from 'react'
import { useAlertStore } from '@/store/alertStore'

export function useAlerts() {
  const alerts = useAlertStore((s) => s.alerts)
  const loading = useAlertStore((s) => s.loading)
  const error = useAlertStore((s) => s.error)
  const initialized = useAlertStore((s) => s.initialized)
  const loadAlerts = useAlertStore((s) => s.loadAlerts)
  const addAlert = useAlertStore((s) => s.addAlert)
  const removeAlert = useAlertStore((s) => s.removeAlert)
  const rearmAlert = useAlertStore((s) => s.rearmAlert)
  const clearError = useAlertStore((s) => s.clearError)

  useEffect(() => {
    if (!initialized) loadAlerts()
  }, [initialized, loadAlerts])

  return { alerts, loading, error, addAlert, removeAlert, rearmAlert, clearError }
}

const POLL_MS = 30_000

/**
 * Mounted once in AppLayout: re-checks alerts every 30 s on every page, so a
 * triggered alert is announced wherever the user is. Pauses while the tab is
 * hidden and checks immediately when it becomes visible again.
 */
export function useAlertNotifications() {
  const loadAlerts = useAlertStore((s) => s.loadAlerts)

  useEffect(() => {
    const check = () => {
      if (document.visibilityState === 'visible') loadAlerts({ silent: true })
    }

    check()
    const interval = setInterval(check, POLL_MS)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', check)
    }
  }, [loadAlerts])
}
