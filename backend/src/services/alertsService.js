import { randomUUID } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import config from '../config/index.js'
import { httpError } from '../utils/httpError.js'

/**
 * Alert storage.
 *
 * Alerts are kept in memory and written to a JSON file after every change,
 * so they survive restarts. Each alert belongs to one browser, identified by
 * the X-Client-Id header (a random UUID the frontend creates once and keeps
 * in localStorage). A client can only see and delete its own alerts.
 *
 * NOTE: on hosts with an ephemeral disk (e.g. Render's free tier) the file is
 * wiped on redeploy. Point ALERTS_FILE at a persistent disk, or swap these
 * functions for a database, if alerts must survive deploys.
 */

export const ALERT_TYPES = ['price_above', 'price_below', 'change_above', 'change_below']

const storeFile = path.resolve(config.alerts.storeFile)
let alerts = []
let loaded = false
let writeQueue = Promise.resolve()

async function ensureLoaded() {
  if (loaded) return
  try {
    const raw = await fs.readFile(storeFile, 'utf8')
    const parsed = JSON.parse(raw)
    alerts = Array.isArray(parsed) ? parsed : []
  } catch (error) {
    if (error.code !== 'ENOENT') console.warn('[alerts] could not read store:', error.message)
    alerts = []
  }
  loaded = true
}

/** Writes the store to disk; writes are queued so they never interleave. */
function persist() {
  const snapshot = JSON.stringify(alerts, null, 2)
  writeQueue = writeQueue
    .then(async () => {
      await fs.mkdir(path.dirname(storeFile), { recursive: true })
      const tmp = `${storeFile}.tmp`
      await fs.writeFile(tmp, snapshot)
      await fs.rename(tmp, storeFile) // atomic replace: no half-written file
    })
    .catch((error) => console.error('[alerts] could not save store:', error.message))
  return writeQueue
}

/** Strips the owner id before an alert is sent to a client. */
function toPublic({ clientId: _clientId, ...alert }) {
  return alert
}

/** Validates the client id header value. */
export function assertClientId(clientId) {
  if (typeof clientId !== 'string' || !/^[A-Za-z0-9-]{8,64}$/.test(clientId)) {
    throw httpError(400, 'Missing or invalid X-Client-Id header')
  }
}

/**
 * Validates and whitelists the fields of a new alert. Anything else in the
 * request body (id, createdAt, triggered, …) is ignored.
 */
function validate(body) {
  const { coinId, coinSymbol, type, value } = body || {}

  if (typeof coinId !== 'string' || !/^[a-z0-9-]{1,100}$/.test(coinId)) {
    throw httpError(400, 'coinId must be a coin slug such as "bitcoin"')
  }
  if (typeof coinSymbol !== 'string' || !/^[A-Za-z0-9]{1,20}$/.test(coinSymbol)) {
    throw httpError(400, 'coinSymbol must be a short ticker such as "BTC"')
  }
  if (!ALERT_TYPES.includes(type)) {
    throw httpError(400, `type must be one of ${ALERT_TYPES.join(', ')}`)
  }
  const num = Number(value)
  if (!Number.isFinite(num) || num <= 0) {
    throw httpError(400, 'value must be a positive number')
  }
  if (type.startsWith('change') && num > 1000) {
    throw httpError(400, 'Percentage alerts must be 1000% or less')
  }

  return { coinId, coinSymbol: coinSymbol.toUpperCase(), type, value: num }
}

/** Lists the alerts of one client. */
export async function getAlerts(clientId) {
  await ensureLoaded()
  return alerts.filter((a) => a.clientId === clientId).map(toPublic)
}

/** Creates an alert for one client. */
export async function createAlert(clientId, body) {
  await ensureLoaded()
  const fields = validate(body)

  const count = alerts.filter((a) => a.clientId === clientId).length
  if (count >= config.alerts.maxPerClient) {
    throw httpError(429, `You can have at most ${config.alerts.maxPerClient} alerts`)
  }

  const alert = {
    id: randomUUID(),
    clientId,
    ...fields,
    createdAt: new Date().toISOString(),
    triggered: false,
    triggeredAt: null,
    triggeredPrice: null,
    triggeredChange: null,
  }

  alerts.push(alert)
  await persist()
  return toPublic(alert)
}

/** Deletes one of the client's alerts. Returns false if it doesn't exist. */
export async function deleteAlert(clientId, id) {
  await ensureLoaded()
  const before = alerts.length
  alerts = alerts.filter((a) => !(a.id === id && a.clientId === clientId))
  if (alerts.length === before) return false
  await persist()
  return true
}

/**
 * Puts a triggered alert back into the "watching" state.
 * Returns the updated alert, or null if it doesn't exist.
 */
export async function rearmAlert(clientId, id) {
  await ensureLoaded()
  const alert = alerts.find((a) => a.id === id && a.clientId === clientId)
  if (!alert) return null
  Object.assign(alert, { triggered: false, triggeredAt: null, triggeredPrice: null, triggeredChange: null })
  await persist()
  return toPublic(alert)
}

/**
 * Decides whether an alert's condition is met by a coin's current data.
 * - price_above:  price >= value
 * - price_below:  price <= value
 * - change_above: 24h change >= +value %
 * - change_below: 24h change <= -value %   (value is entered as a positive number)
 */
export function isConditionMet(alert, coin) {
  switch (alert.type) {
    case 'price_above':
      return coin.price >= alert.value
    case 'price_below':
      return coin.price <= alert.value
    case 'change_above':
      return coin.change_24h >= Math.abs(alert.value)
    case 'change_below':
      return coin.change_24h <= -Math.abs(alert.value)
    default:
      return false
  }
}

/**
 * Checks every untriggered alert against the market list and marks the ones
 * whose condition is met. Called on a timer by jobs/alertChecker.js.
 *
 * @param {Array} coins - normalised market list from marketService.getMarket()
 * @returns {Promise<Array>} the alerts that were triggered by this check
 */
export async function evaluateAlerts(coins) {
  await ensureLoaded()
  const bySlug = new Map(coins.map((c) => [c.id, c]))
  const fired = []

  for (const alert of alerts) {
    if (alert.triggered) continue
    const coin = bySlug.get(alert.coinId)
    if (!coin) continue // coin left the top 100; skip until it's back

    if (isConditionMet(alert, coin)) {
      alert.triggered = true
      alert.triggeredAt = new Date().toISOString()
      alert.triggeredPrice = coin.price
      alert.triggeredChange = coin.change_24h
      fired.push(alert)
    }
  }

  if (fired.length) await persist()
  return fired.map(toPublic)
}

/** Unique coin ids that have at least one alert still being watched. */
export async function getWatchedCoinIds() {
  await ensureLoaded()
  return [...new Set(alerts.filter((a) => !a.triggered).map((a) => a.coinId))]
}
