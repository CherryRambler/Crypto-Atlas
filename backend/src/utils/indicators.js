/**
 * Small, dependency-free technical indicators used by the insights service.
 * Every function takes an array of numbers (oldest first) and returns null
 * when there is not enough data.
 */

/** Simple moving average of the last `period` values. */
export function sma(values, period) {
  if (values.length < period) return null
  const slice = values.slice(-period)
  return slice.reduce((sum, v) => sum + v, 0) / period
}

/** Relative Strength Index (Wilder's smoothing). 0–100. */
export function rsi(values, period = 14) {
  if (values.length < period + 1) return null

  let gains = 0
  let losses = 0
  for (let i = 1; i <= period; i++) {
    const diff = values[i] - values[i - 1]
    if (diff >= 0) gains += diff
    else losses -= diff
  }

  let avgGain = gains / period
  let avgLoss = losses / period

  for (let i = period + 1; i < values.length; i++) {
    const diff = values[i] - values[i - 1]
    avgGain = (avgGain * (period - 1) + Math.max(diff, 0)) / period
    avgLoss = (avgLoss * (period - 1) + Math.max(-diff, 0)) / period
  }

  if (avgLoss === 0) return 100
  const rs = avgGain / avgLoss
  return 100 - 100 / (1 + rs)
}

/**
 * Annualised volatility (in %) from daily closes: the standard deviation of
 * daily returns over the last `period` days, scaled by sqrt(365).
 */
export function annualisedVolatility(dailyCloses, period = 30) {
  if (dailyCloses.length < period + 1) return null
  const closes = dailyCloses.slice(-(period + 1))
  const returns = []
  for (let i = 1; i < closes.length; i++) {
    returns.push(Math.log(closes[i] / closes[i - 1]))
  }
  const mean = returns.reduce((s, r) => s + r, 0) / returns.length
  const variance = returns.reduce((s, r) => s + (r - mean) ** 2, 0) / (returns.length - 1)
  return Math.sqrt(variance) * Math.sqrt(365) * 100
}

/** Largest peak-to-trough fall (in %) over the series. */
export function maxDrawdown(values) {
  if (values.length < 2) return null
  let peak = values[0]
  let worst = 0
  for (const v of values) {
    if (v > peak) peak = v
    worst = Math.min(worst, (v - peak) / peak)
  }
  return worst * 100
}
