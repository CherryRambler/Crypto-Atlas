// ── Anonymous browser identity ────────────────────────────────────────────
// The backend has no user accounts, so each browser gets a random id that is
// sent as the X-Client-Id header. Alerts are stored per id, so visitors only
// see and delete their own alerts.

const KEY = 'cryptoatlas-client-id'

function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  // Fallback for very old browsers / non-secure contexts
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

let memoryId = null

export function getClientId() {
  try {
    let id = localStorage.getItem(KEY)
    if (!id) {
      id = makeId()
      localStorage.setItem(KEY, id)
    }
    return id
  } catch {
    // localStorage blocked (private mode etc.): keep an id for this tab only
    memoryId ??= makeId()
    return memoryId
  }
}
