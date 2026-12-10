import axios from 'axios'
import { cache } from '../cache/index.js'
import config from '../config/index.js'
import { httpError } from '../utils/httpError.js'
import { sma, rsi, annualisedVolatility, maxDrawdown } from '../utils/indicators.js'
import { getChart, isValidTimeframe } from './chartService.js'

const { baseUrl: cmcBase, apiKey: cmcKey } = config.coinmarketcap

function cmcHeaders() {
  return { 'X-CMC_PRO_API_KEY': cmcKey }
}

/** CMC slugs are lower-case letters, digits and dashes. */
const SLUG_PATTERN = /^[a-z0-9-]{1,100}$/

/**
 * Fetches the latest CMC quote for a coin slug (cached).
 * Throws a 404 for an unknown coin instead of crashing with a TypeError.
 */
async function getQuote(id) {
  const slug = String(id).toLowerCase()
  if (!SLUG_PATTERN.test(slug)) throw httpError(400, 'Invalid coin id')

  const CACHE_KEY = `quote-${slug}`
  const cached = cache.get(CACHE_KEY)
  if (cached) return cached

  let cmcData
  try {
    ;({ data: cmcData } = await axios.get(`${cmcBase}/cryptocurrency/quotes/latest`, {
      headers: cmcHeaders(),
      params: { slug, convert: 'USD' },
      timeout: config.httpTimeoutMs,
    }))
  } catch (error) {
    // CMC answers 400 "Invalid value for slug" for unknown coins
    if (error.response?.status === 400) throw httpError(404, `Coin "${slug}" not found`)
    throw httpError(502, 'Market data provider is unavailable')
  }

  const d = Object.values(cmcData.data || {})[0]
  if (!d) throw httpError(404, `Coin "${slug}" not found`)

  const q = d.quote.USD
  const quote = {
    id: d.slug,
    cmcId: d.id,
    symbol: d.symbol,
    name: d.name,
    image: `https://s2.coinmarketcap.com/static/img/coins/64x64/${d.id}.png`,
    description: `Leading cryptocurrency ${d.name} listed on major exchanges.`,
    rank: d.cmc_rank,
    price: q.price,
    change_1h: q.percent_change_1h,
    change_24h: q.percent_change_24h,
    change_7d: q.percent_change_7d,
    change_30d: q.percent_change_30d,
    market_cap: q.market_cap,
    volume: q.volume_24h,
    circulating_supply: d.circulating_supply,
    max_supply: d.max_supply,
    fdv: q.fully_diluted_market_cap,
  }

  cache.set(CACHE_KEY, quote, config.cache.coin)
  return quote
}

/**
 * Fetches detailed information for a single coin: CMC quote + price chart.
 *
 * @param {string} id - The CMC slug of the coin (e.g. "bitcoin").
 * @param {string} timeframe - 24h|7d|30d|90d
 * @returns {Promise<Object>}
 */
export async function getCoin(id, timeframe = '24h') {
  if (!isValidTimeframe(timeframe)) {
    throw httpError(400, 'timeframe must be one of 24h, 7d, 30d, 90d')
  }

  const quote = await getQuote(id)
  const { candles, source } = await getChart(quote.symbol, timeframe)

  // Reuse the trending flag from the cached market list, if it is loaded
  const listed = cache.get('market')?.find((c) => c.id === quote.id)

  return {
    ...quote,
    trending: Boolean(listed?.trending),
    chartData: candles,
    chartSource: source, // 'binance' | 'cryptocompare' | null (no chart available)
    timeframe,
  }
}

// ── Insights ───────────────────────────────────────────────────────────────

const fmtPct = (v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`

/**
 * Builds rule-based insights from real indicators computed on 90 days of
 * daily candles (RSI, moving averages, volatility, drawdown) plus the
 * 1h/24h/7d changes and volume from CMC.
 *
 * Response shape (consumed directly by the frontend):
 * {
 *   sentiment: 'bullish' | 'bearish' | 'neutral',
 *   score: number,            // sum of signal weights, -6..+6
 *   movement: string,         // "why is it moving"
 *   trend: string,            // trend summary
 *   risk: string,             // risk assessment
 *   riskLevel: 'low' | 'medium' | 'high' | 'unknown',
 *   signals: [{ type, label, detail }],
 *   indicators: { rsi14, sma20, sma50, volatility30d, maxDrawdown90d, volumeToMarketCap }
 * }
 */
export async function getCoinInsights(id) {
  const CACHE_KEY = `insights-v4-${String(id).toLowerCase()}`
  const cached = cache.get(CACHE_KEY)
  if (cached) return cached

  const quote = await getQuote(id)
  const { candles } = await getChart(quote.symbol, '90d')
  const closes = candles.map((c) => c.close)

  const change24h = quote.change_24h ?? 0
  const change7d = quote.change_7d ?? 0
  const price = quote.price

  const indicators = {
    rsi14: rsi(closes, 14),
    sma20: sma(closes, 20),
    sma50: sma(closes, 50),
    volatility30d: annualisedVolatility(closes, 30),
    maxDrawdown90d: maxDrawdown(closes),
    volumeToMarketCap: quote.market_cap ? quote.volume / quote.market_cap : null,
  }

  // Each signal adds +1 (bullish), -1 (bearish) or 0 to the score.
  const signals = []
  const add = (weight, label, detail) =>
    signals.push({ type: weight > 0 ? 'positive' : weight < 0 ? 'negative' : 'neutral', weight, label, detail })

  // 1. Short-term momentum
  if (change24h > 2) add(1, '24h momentum', `Up ${fmtPct(change24h)} in the last 24 hours.`)
  else if (change24h < -2) add(-1, '24h momentum', `Down ${fmtPct(change24h)} in the last 24 hours.`)
  else add(0, '24h momentum', `Flat over 24 hours (${fmtPct(change24h)}).`)

  // 2. Weekly momentum
  if (change7d > 5) add(1, '7d momentum', `Up ${fmtPct(change7d)} over the week.`)
  else if (change7d < -5) add(-1, '7d momentum', `Down ${fmtPct(change7d)} over the week.`)
  else add(0, '7d momentum', `Little net change over the week (${fmtPct(change7d)}).`)

  // 3–4. Price vs moving averages
  if (indicators.sma20) {
    const above = price > indicators.sma20
    add(above ? 1 : -1, '20-day average',
      `Price is ${above ? 'above' : 'below'} its 20-day average ($${indicators.sma20.toPrecision(6)}).`)
  }
  if (indicators.sma50) {
    const above = price > indicators.sma50
    add(above ? 1 : -1, '50-day average',
      `Price is ${above ? 'above' : 'below'} its 50-day average ($${indicators.sma50.toPrecision(6)}).`)
  }

  // 5. Golden / death cross state
  if (indicators.sma20 && indicators.sma50) {
    const up = indicators.sma20 > indicators.sma50
    add(up ? 1 : -1, 'Average crossover',
      up ? 'The 20-day average is above the 50-day average (uptrend structure).'
         : 'The 20-day average is below the 50-day average (downtrend structure).')
  }

  // 6. RSI: overbought / oversold act as contrarian warnings
  if (indicators.rsi14 !== null) {
    const r = indicators.rsi14
    if (r >= 70) add(-1, 'RSI (14)', `RSI is ${r.toFixed(0)}: overbought, pullbacks are common from here.`)
    else if (r <= 30) add(1, 'RSI (14)', `RSI is ${r.toFixed(0)}: oversold, rebounds are common from here.`)
    else add(0, 'RSI (14)', `RSI is ${r.toFixed(0)}: neither overbought nor oversold.`)
  }

  const score = signals.reduce((s, sig) => s + sig.weight, 0)
  const sentiment = score >= 2 ? 'bullish' : score <= -2 ? 'bearish' : 'neutral'

  // ── Text sections ──
  const direction = change24h >= 0 ? 'up' : 'down'
  const volRatio = indicators.volumeToMarketCap
  const volumeNote =
    volRatio === null ? ''
    : volRatio > 0.15 ? ' Trading volume is unusually heavy relative to its market cap, so the move has strong participation.'
    : volRatio < 0.02 ? ' Trading volume is light relative to its market cap, so the move may lack conviction.'
    : ' Trading volume is in a normal range for its size.'

  const movement =
    `${quote.name} is ${direction} ${fmtPct(change24h)} over 24 hours ` +
    `(${fmtPct(quote.change_1h ?? 0)} in the last hour, ${fmtPct(change7d)} over 7 days).` +
    volumeNote

  let trend
  if (closes.length < 20) {
    trend = `Not enough price history to compute moving averages for ${quote.name}; ` +
      `the view above is based on recent price changes only.`
  } else {
    const positives = signals.filter((s) => s.weight > 0).length
    const negatives = signals.filter((s) => s.weight < 0).length
    trend =
      `${positives} of ${signals.length} signals are bullish and ${negatives} bearish (score ${score >= 0 ? '+' : ''}${score}). ` +
      signals.filter((s) => s.weight !== 0).map((s) => s.detail).join(' ')
  }

  let riskLevel = 'unknown'
  let risk = 'Not enough price history to estimate volatility.'
  if (indicators.volatility30d !== null) {
    const v = indicators.volatility30d
    riskLevel = v > 90 ? 'high' : v > 50 ? 'medium' : 'low'
    risk =
      `Annualised 30-day volatility is ${v.toFixed(0)}% (${riskLevel} for crypto)` +
      (indicators.maxDrawdown90d !== null
        ? `, and the largest fall from a peak in the last 90 days was ${Math.abs(indicators.maxDrawdown90d).toFixed(1)}%.`
        : '.') +
      (riskLevel === 'high' ? ' Size positions carefully; double-digit daily swings are possible.' : '')
  }

  const insights = {
    coinId: quote.id,
    generatedAt: new Date().toISOString(),
    sentiment,
    score,
    movement,
    trend,
    risk,
    riskLevel,
    signals,
    indicators,
    metrics: { price, market_cap: quote.market_cap },
  }

  cache.set(CACHE_KEY, insights, config.cache.insights)
  return insights
}
