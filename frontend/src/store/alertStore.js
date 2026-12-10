import { create } from 'zustand'
import { fetchAlerts, createAlert, deleteAlert, rearmAlert } from '@/services/api'

const STORAGE_KEY = 'cryptoatlas-alerts'
// Ids of triggered alerts the user has already been told about
const NOTIFIED_KEY = 'cryptoatlas-alerts-notified'

function load(key) {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function save(key, value) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage unavailable; ignore persistence failures.
  }
}

export function describeAlert(alert) {
  switch (alert.type) {
    case 'price_above':
      return `${alert.coinSymbol} rose above $${alert.value}`
    case 'price_below':
      return `${alert.coinSymbol} fell below $${alert.value}`
    case 'change_above':
      return `${alert.coinSymbol} gained more than ${alert.value}% in 24h`
    case 'change_below':
      return `${alert.coinSymbol} lost more than ${alert.value}% in 24h`
    default:
      return `${alert.coinSymbol} alert triggered`
  }
}

/** Shows a system notification if the user allowed them. */
function showBrowserNotification(alert) {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
  const price = alert.triggeredPrice
  try {
    new Notification('CryptoAtlas alert', {
      body: `${describeAlert(alert)}${price ? ` (now $${price.toLocaleString()})` : ''}`,
      icon: '/favicon.svg',
      tag: alert.id, // avoid duplicate notifications for the same alert
    })
  } catch {
    // Some mobile browsers only allow notifications from a service worker
  }
}

/** Asks for notification permission (call from a click handler). */
export async function requestNotificationPermission() {
  if (typeof Notification === 'undefined') return 'unsupported'
  if (Notification.permission === 'default') {
    return Notification.requestPermission()
  }
  return Notification.permission
}

export const useAlertStore = create((set, get) => ({
  alerts: load(STORAGE_KEY),
  loading: false,
  error: null,
  initialized: false,
  // Triggered alerts waiting to be shown as in-app toasts
  pendingToasts: [],

  /**
   * Loads alerts from the backend. Any alert that is triggered and hasn't
   * been announced yet produces a toast and a browser notification.
   * Called on start and then every 30 s by useAlertNotifications().
   */
  loadAlerts: async ({ silent = false } = {}) => {
    if (get().loading) return
    if (!silent) set({ loading: true, error: null })

    try {
      const alerts = await fetchAlerts()
      save(STORAGE_KEY, alerts)

      const notified = new Set(load(NOTIFIED_KEY))
      const fresh = alerts.filter((a) => a.triggered && !notified.has(a.id))
      fresh.forEach((a) => {
        notified.add(a.id)
        showBrowserNotification(a)
      })
      // Forget ids of alerts that no longer exist or were re-armed
      const stillTriggered = new Set(alerts.filter((a) => a.triggered).map((a) => a.id))
      save(NOTIFIED_KEY, [...notified].filter((id) => stillTriggered.has(id)))

      set((s) => ({
        alerts,
        loading: false,
        initialized: true,
        pendingToasts: [...s.pendingToasts, ...fresh],
      }))
    } catch (err) {
      set({ error: silent ? get().error : err.message, loading: false, initialized: true })
    }
  },

  addAlert: async (alert) => {
    set({ loading: true, error: null })

    try {
      const created = await createAlert(alert)
      const next = [...get().alerts, created]
      save(STORAGE_KEY, next)
      set({ alerts: next, loading: false })
      return created
    } catch (err) {
      set({ error: err.message, loading: false })
      throw err
    }
  },

  removeAlert: async (id) => {
    const previousAlerts = get().alerts
    const nextAlerts = previousAlerts.filter((alert) => alert.id !== id)

    save(STORAGE_KEY, nextAlerts)
    set({ alerts: nextAlerts })

    try {
      await deleteAlert(id)
    } catch (err) {
      save(STORAGE_KEY, previousAlerts)
      set({ alerts: previousAlerts, error: err.message })
    }
  },

  rearmAlert: async (id) => {
    try {
      const updated = await rearmAlert(id)
      const next = get().alerts.map((a) => (a.id === id ? updated : a))
      save(STORAGE_KEY, next)
      set({ alerts: next })
    } catch (err) {
      set({ error: err.message })
    }
  },

  dismissToast: (id) =>
    set((s) => ({ pendingToasts: s.pendingToasts.filter((a) => a.id !== id) })),

  clearError: () => set({ error: null }),
}))
