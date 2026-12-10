import { create } from 'zustand'

/**
 * Tracks whether the backend is actually answering, so the "LIVE" badge in
 * the navbar reflects reality instead of always saying LIVE.
 * apiFetch() in services/api.js reports every market-data request here.
 */
export const useStatusStore = create((set) => ({
  lastSuccessAt: null, // ms timestamp of the last successful market-data response
  lastErrorAt: null,   // ms timestamp of the last failed request
  lastError: null,

  reportSuccess: () => set({ lastSuccessAt: Date.now(), lastError: null }),
  reportError: (message) => set({ lastErrorAt: Date.now(), lastError: message }),
}))

/** Data older than this is shown as "Delayed" rather than "Live". */
export const STALE_AFTER_MS = 2 * 60 * 1000

/**
 * Works out the connection state:
 *  - 'connecting': nothing has loaded yet
 *  - 'offline':    the most recent request failed
 *  - 'stale':      last good data is older than STALE_AFTER_MS
 *  - 'live':       fresh data
 */
export function getConnectionState({ lastSuccessAt, lastErrorAt }, now = Date.now()) {
  if (!lastSuccessAt && !lastErrorAt) return 'connecting'
  if (lastErrorAt && (!lastSuccessAt || lastErrorAt > lastSuccessAt)) return 'offline'
  if (now - lastSuccessAt > STALE_AFTER_MS) return 'stale'
  return 'live'
}
