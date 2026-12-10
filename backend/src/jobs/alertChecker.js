import config from '../config/index.js'
import { getMarket } from '../services/marketService.js'
import { evaluateAlerts, getWatchedCoinIds } from '../services/alertsService.js'

let timer = null
let running = false

/**
 * One check: load the market list (served from cache most of the time, so
 * this costs at most one CMC call per cache period) and evaluate alerts.
 */
export async function runAlertCheck() {
  if (running) return [] // previous check still in progress
  running = true
  try {
    const watched = await getWatchedCoinIds()
    if (watched.length === 0) return []

    const coins = await getMarket()
    const fired = await evaluateAlerts(coins)
    for (const alert of fired) {
      console.log(
        `[alerts] triggered ${alert.id}: ${alert.coinSymbol} ${alert.type} ${alert.value} ` +
        `(price ${alert.triggeredPrice}, 24h ${alert.triggeredChange?.toFixed(2)}%)`
      )
    }
    return fired
  } catch (error) {
    console.warn('[alerts] check failed:', error.message)
    return []
  } finally {
    running = false
  }
}

/** Starts checking alerts every config.alerts.checkIntervalMs. */
export function startAlertChecker() {
  if (timer) return
  timer = setInterval(runAlertCheck, config.alerts.checkIntervalMs)
  timer.unref() // don't keep the process alive just for this timer
  runAlertCheck()
  console.log(`   Alert checker: every ${config.alerts.checkIntervalMs / 1000}s`)
}

export function stopAlertChecker() {
  clearInterval(timer)
  timer = null
}
