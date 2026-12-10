# 🌐 CryptoAtlas: Real-Time Crypto Intelligence

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Express](https://img.shields.io/badge/Express.js-000000?logo=express&logoColor=white)](https://expressjs.com/)

**CryptoAtlas** is a cryptocurrency monitoring dashboard. It combines live market data, price charts, a news feed, rule-based market insights and server-side price alerts in a bold neo-brutalist interface.

---

## ⚡ Live Demo

- **Frontend:** [https://crypto-atlas.vercel.app/](https://crypto-atlas.vercel.app/)
- **Backend API:** [https://crypto-atlas.onrender.com](https://crypto-atlas.onrender.com)

> The backend runs on Render's free tier, which sleeps when idle. The first request after a while can take around 30 seconds.

---

## ✨ Features

- **📊 Live market data:** the top 100 coins from **CoinMarketCap**, refreshed every 30 seconds in the background, so the table never flashes back to a loading state.
- **🔥 Trending coins:** a working "Trending" filter and HOT badges, based on CoinGecko's trending list. If CoinGecko is unavailable, it falls back to the coins with the highest trading volume relative to market cap.
- **📈 Price charts with fallback:** 24H, 7D, 30D and 90D charts. Each range covers exactly the period on its label. Data comes from **Binance**, with automatic fallback to **CryptoCompare** when Binance is blocked (for example on US-hosted servers) or doesn't list the coin.
- **🔔 Price alerts that actually fire:** alert when a price goes above or below a target, or when the 24h change passes a percentage.
  - The backend checks every alert against live prices **every minute**, even when no one has the site open.
  - When an alert triggers, you get an **in-app pop-up** and, if you allow it, a **browser notification**.
  - Alerts are **saved to disk**, so they survive server restarts, and they belong to **your browser only**. No sign-up is needed.
  - Triggered alerts show the time and price they fired at, and can be re-armed with one click.
- **🧠 Rule-based market insights:** a bullish, bearish or neutral verdict scored from real indicators over 90 days of prices:
  - RSI (14)
  - price against its 20-day and 50-day moving averages, and whether those averages have crossed
  - 24h and 7-day momentum
  - 30-day volatility and the largest fall from a peak, which give a risk level
- **🟢 Honest connection status:** the badge in the navbar shows **LIVE**, **DELAYED** or **OFFLINE** based on whether data is actually loading.
- **🌍 Global metrics:** total market cap, 24h change and number of active coins.
- **📰 News feed:** crypto news from NewsAPI and CryptoCompare, with CoinDesk's RSS feed as a fallback.
- **🎨 Neo-brutalist UI:** thick borders, hard shadows, Space Grotesk and Space Mono type, built with Tailwind CSS.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, React Router, Zustand (state), Recharts, Tailwind CSS, Lucide icons, date-fns |
| **Backend** | Node.js, Express, Axios, RSS Parser, Node-Cache |
| **Data providers** | CoinMarketCap (market data), Binance + CryptoCompare (charts), CoinGecko (trending), NewsAPI / CryptoCompare / CoinDesk RSS (news), Alternative.me (Fear & Greed) |
| **Security** | Helmet, Express Rate Limit, CORS, input validation, per-browser alert ownership |

---

## ⚙️ Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- A [CoinMarketCap API key](https://pro.coinmarketcap.com/) (the free tier is enough)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/CherryRambler/Crypto-Atlas.git
   cd Crypto-Atlas
   ```

2. **Set up the backend:**
   ```bash
   cd backend
   npm install
   cp .env.example .env   # then add your API keys
   npm run dev
   ```

3. **Set up the frontend** (in a second terminal):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **Open the app:** go to [http://localhost:5173](http://localhost:5173). In development, Vite forwards `/api` requests to the backend on port 5000.

---

## 🔑 Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Description |
| :--- | :---: | :--- |
| `COINMARKETCAP_API_KEY` | ✅ | Market data, coin quotes and global metrics. |
| `PORT` | | Port the API listens on (default `5000` in `.env.example`). |
| `NODE_ENV` | | `development` or `production`. |
| `CORS_ORIGIN` | | URL of the frontend allowed to call the API (default `http://localhost:5173`). |
| `CRYPTOCOMPARE_API_KEY` | | News feed. Also raises the rate limit for the chart fallback. |
| `NEWS_API_KEY` | | Extra news from NewsAPI.org. |
| `ALERTS_FILE` | | File where alerts are saved (default `data/alerts.json`). |
| `ALERT_CHECK_INTERVAL_MS` | | How often alerts are checked against prices (default `60000`, i.e. one minute). |

Without the optional news keys, the news feed uses CoinDesk's RSS feed.

### Frontend (`frontend/.env`)

| Variable | Description |
| :--- | :--- |
| `VITE_API_BASE_URL` | Base URL of the API (default `/api`). On Vercel, `vercel.json` forwards `/api` to the Render backend. |

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/market` | Top 100 coins, each with a `trending` flag. |
| `GET` | `/api/market/global` | Total market cap, volume, BTC/ETH dominance. |
| `GET` | `/api/market/sentiment` | Crypto Fear & Greed index. |
| `GET` | `/api/coins/:id?timeframe=24h\|7d\|30d\|90d` | Coin details and chart data, plus `chartSource` (`binance`, `cryptocompare` or `null`). Unknown coins return `404`. |
| `GET` | `/api/coins/:id/insights` | Sentiment, score, written analysis, risk level, signals and indicators. |
| `GET` | `/api/news` | Aggregated news, newest first. |
| `GET` | `/api/alerts` | Your alerts, including whether each has triggered. |
| `POST` | `/api/alerts` | Create an alert. Body: `{ coinId, coinSymbol, type, value }`. |
| `POST` | `/api/alerts/:id/rearm` | Start watching a triggered alert again. |
| `DELETE` | `/api/alerts/:id` | Delete an alert. |
| `GET` | `/health` | Health check. |

Alert `type` is one of `price_above`, `price_below`, `change_above` or `change_below`. For the percentage types, `value` is a positive number: for `change_below`, `5` means "24h change of −5% or worse".

Every `/api/alerts` request must send an `X-Client-Id` header. The frontend creates this random ID once per browser and keeps it in local storage. Alerts are stored per ID, so each visitor only sees and changes their own.

---

## 🔔 How Alerts Work

1. You create an alert in the app. The backend checks its fields and saves it to `ALERTS_FILE`.
2. Every minute, a background job (`backend/src/jobs/alertChecker.js`) compares every alert that hasn't fired yet with the latest market prices. When a condition is met, the alert is marked **triggered**, along with the time and price.
3. The frontend checks your alerts every 30 seconds on every page, and pauses while the tab is hidden. Each alert that has just fired shows an in-app pop-up and a browser notification, once.
4. A triggered alert stays in your list until you delete it or re-arm it.

> ⚠️ **Hosting note:** Render's free tier wipes its disk on every deploy, which deletes the alerts file. To keep alerts across deploys, point `ALERTS_FILE` at a persistent disk, or replace the storage functions in `backend/src/services/alertsService.js` with a database.

---

## 📂 Project Structure

```text
Crypto-Atlas/
├── backend/                     # Express.js API
│   ├── src/
│   │   ├── app.js               # Middleware, routes, error handling
│   │   ├── server.js            # Starts the server and the alert checker
│   │   ├── config/              # Settings read from environment variables
│   │   ├── cache/               # In-memory cache (node-cache)
│   │   ├── jobs/                # alertChecker.js: checks alerts every minute
│   │   ├── routes/              # market, coins, news, alerts
│   │   ├── services/            # market, coins (+ insights), chart, news, sentiment, alerts
│   │   ├── utils/               # Technical indicators, HTTP error helper
│   │   └── middleware/          # Global error handler
│   └── .env.example             # Environment variable template
├── frontend/                    # React + Vite app
│   ├── src/
│   │   ├── pages/               # Dashboard, coin detail, alerts
│   │   ├── components/          # Layout (navbar, live badge), dashboard, coin, shared (alerts, insights, news)
│   │   ├── hooks/               # useMarket, useCoin, useAlerts (+ alert polling)
│   │   ├── store/               # Zustand stores: market, alerts, connection status
│   │   ├── services/            # API calls, client cache, browser ID
│   │   └── styles/              # Global styles
│   ├── tailwind.config.js       # Neo-brutalist theme
│   └── vercel.json              # Forwards /api to the backend on Vercel
└── README.md
```

---

## 📜 License

Distributed under the MIT License.

---

Built with ❤️ for the crypto community.
