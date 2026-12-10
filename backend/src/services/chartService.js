import axios from 'axios'
import { cache } from '../cache/index.js'
import config from '../config/index.js'

/**
 * How many candles of which size each timeframe needs, so the chart covers
 * exactly the period on its label (24 hours, 7 days, 30 days, 90 days).
 *
 *  - binance: interval + number of candles for /klines
 *  - cryptocompare: endpoint (histominute|histohour|histoday) + aggregate + limit
 */
export const TIMEFRAMES = {
  '24h': {
    binance: { interval: '15m', limit: 96 }, // 96 × 15 min = 24 h
    cryptocompare: { endpoint: 'histominute', aggregate: 15, limit: 96 },
  },
  '7d': {
    binance: { interval: '1h', limit: 168 }, // 168 × 1 h = 7 d
    cryptocompare: { endpoint: 'histohour', aggregate: 1, limit: 168 },
  },
  '30d': {
    binance: { interval: '4h', limit: 180 }, // 180 × 4 h = 30 d
    cryptocompare: { endpoint: 'histohour', aggregate: 4, limit: 180 },
  },
  '90d': {
    binance: { interval: '1d', limit: 90 }, // 90 × 1 d = 90 d
    cryptocompare: { endpoint: 'histoday', aggregate: 1, limit: 90 },
  },
}

export function isValidTimeframe(timeframe) {
  return Object.hasOwn(TIMEFRAMES, timeframe)
}

/** Primary source: Binance klines for SYMBOL/USDT. */
async function fromBinance(symbol, { interval, limit }) {
  const { data } = await axios.get(`${config.binance.baseUrl}/klines`, {
    params: { symbol: `${symbol}USDT`, interval, limit },
    timeout: config.httpTimeoutMs,
  })

  return data.map((k) => ({
    time: k[0],
    open: parseFloat(k[1]),
    high: parseFloat(k[2]),
    low: parseFloat(k[3]),
    close: parseFloat(k[4]),
    price: parseFloat(k[4]),
    volume: parseFloat(k[5]),
  }))
}

/** Fallback source: CryptoCompare history for SYMBOL/USD. */
async function fromCryptoCompare(symbol, { endpoint, aggregate, limit }) {
  const params = { fsym: symbol, tsym: 'USD', aggregate, limit }
  if (config.cryptocompare.apiKey) params.api_key = config.cryptocompare.apiKey

  const { data } = await axios.get(`${config.cryptocompareCharts.baseUrl}/${endpoint}`, {
    params,
    timeout: config.httpTimeoutMs,
  })

  if (data.Response === 'Error') {
    throw new Error(data.Message || 'CryptoCompare returned an error')
  }

  return data.Data.Data
    // CryptoCompare returns limit + 1 points and zero-filled rows for
    // periods before a coin existed; drop those.
    .filter((c) => c.close > 0)
    .slice(-limit)
    .map((c) => ({
      time: c.time * 1000,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
      price: c.close,
      volume: c.volumefrom,
    }))
}

/**
 * Returns price candles for a coin over a timeframe.
 * Tries Binance first, then CryptoCompare. Never throws: if both sources
 * fail the result has an empty `candles` array and `source: null`.
 *
 * @param {string} symbol - e.g. "BTC"
 * @param {string} timeframe - 24h|7d|30d|90d
 * @returns {Promise<{ candles: Array, source: string|null }>}
 */
export async function getChart(symbol, timeframe = '24h') {
  const tf = TIMEFRAMES[timeframe] || TIMEFRAMES['24h']
  const upper = symbol.toUpperCase()
  const CACHE_KEY = `chart-${upper}-${timeframe}`

  const cached = cache.get(CACHE_KEY)
  if (cached) return cached

  const sources = [
    ['binance', () => fromBinance(upper, tf.binance)],
    ['cryptocompare', () => fromCryptoCompare(upper, tf.cryptocompare)],
  ]

  for (const [name, load] of sources) {
    try {
      const candles = await load()
      if (candles.length >= 2) {
        const result = { candles, source: name }
        cache.set(CACHE_KEY, result, config.cache.chart)
        return result
      }
    } catch (error) {
      // 451 = Binance refusing a restricted location (e.g. US-hosted servers)
      // 400 = Binance does not list SYMBOLUSDT
      const status = error.response?.status
      console.warn(`[chart] ${name} failed for ${upper} ${timeframe}: ${status || ''} ${error.message}`)
    }
  }

  // Cache the empty result briefly so a missing pair doesn't hammer both APIs
  const empty = { candles: [], source: null }
  cache.set(CACHE_KEY, empty, 60)
  return empty
}
