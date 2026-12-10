/**
 * Central configuration loaded from environment variables.
 * Import this everywhere instead of reading process.env directly.
 */
const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',

  coinmarketcap: {
    baseUrl: process.env.COINMARKETCAP_BASE_URL || 'https://pro-api.coinmarketcap.com/v1',
    apiKey: process.env.COINMARKETCAP_API_KEY || '',
  },

  binance: {
    baseUrl: process.env.BINANCE_BASE_URL || 'https://api.binance.com/api/v3',
  },

  // Free fallback for charts when Binance is unreachable (it blocks US servers)
  // or does not list the pair. An API key is optional but raises the rate limit.
  cryptocompareCharts: {
    baseUrl: 'https://min-api.cryptocompare.com/data/v2',
  },

  // Used only for the "trending" list (free, no key)
  coingecko: {
    baseUrl: process.env.COINGECKO_BASE_URL || 'https://api.coingecko.com/api/v3',
  },

  alerts: {
    // JSON file the alerts are saved to, so they survive restarts
    storeFile: process.env.ALERTS_FILE || 'data/alerts.json',
    // How often the backend compares alerts against live prices (ms)
    checkIntervalMs: parseInt(process.env.ALERT_CHECK_INTERVAL_MS || '60000', 10),
    maxPerClient: 50,
  },

  // Network timeout for every upstream request (ms)
  httpTimeoutMs: 10_000,

  cryptocompare: {
    apiKey: process.env.CRYPTOCOMPARE_API_KEY || '',
    newsUrl: 'https://min-api.cryptocompare.com/data/v2/news/?lang=EN',
  },

  newsapi: {
    apiKey: process.env.NEWS_API_KEY || '',
    baseUrl: 'https://newsapi.org/v2',
  },

  cache: {
    // seconds
    market: 60,
    coin: 60,
    insights: 5 * 60,
    news: 10 * 60,
    sentiment: 60 * 60, // 1 hour
    global: 10 * 60,    // 10 mins
    chart: 5 * 60,
    trending: 10 * 60,
  },

  alternativeMe: {
    sentimentUrl: 'https://api.alternative.me/fng/',
  },
}

export default config
