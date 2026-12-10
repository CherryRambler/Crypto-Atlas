import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import clsx from 'clsx'
import { useMarket } from '@/hooks/useMarket'
import { useMarketStore } from '@/store/marketStore'
import MarketFilters from '@/components/dashboard/MarketFilters'
import CoinTable from '@/components/dashboard/CoinTable'
import NewsCard, { NewsCardSkeletons } from '@/components/shared/NewsCard'
import { fetchNews, fetchGlobalStats } from '@/services/api'

const TILE_COLORS = ['bg-white', 'bg-brut-lilac', 'bg-brut-pink', 'bg-brut-mint']

function formatCompact(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return '--'
  if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`
  if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`
  return `$${value.toFixed(0)}`
}

function formatPrice(value) {
  if (value === null || value === undefined) return '--'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: value >= 1 ? 2 : 4,
    maximumFractionDigits: value >= 1 ? 2 : 6,
  }).format(value)
}

function Hero({ coins, global }) {
  const gainers = coins.filter((coin) => coin.change_24h > 0).length
  const losers = coins.filter((coin) => coin.change_24h < 0).length
  const totalMarketCap = global?.total_market_cap || coins.reduce((sum, coin) => sum + (coin.market_cap || 0), 0)
  const totalVolume = global?.total_volume || coins.reduce((sum, coin) => sum + (coin.volume || 0), 0)
  const mcChange = global?.market_cap_change_percentage_24h_usd
  const activeCoins = global?.active_cryptocurrencies || coins.length

  let headline = <>Market<br />Overview</>
  if (typeof mcChange === 'number') {
    headline = (
      <>
        The market<br />is {mcChange >= 0 ? 'up' : 'down'} {Math.abs(mcChange).toFixed(1)}%
      </>
    )
  }

  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <h1 className="text-5xl font-bold uppercase leading-[0.95] tracking-tighter sm:text-6xl lg:text-7xl">
        {headline}
      </h1>

      {coins.length > 0 && (
        <dl className="border-3 border-ink bg-white px-5 py-4 font-mono text-sm leading-7 shadow-brut">
          <div className="flex justify-between gap-6"><dt>MKT CAP</dt><dd className="font-bold">{formatCompact(totalMarketCap)}</dd></div>
          <div className="flex justify-between gap-6"><dt>VOLUME</dt><dd className="font-bold">{formatCompact(totalVolume)}</dd></div>
          <div className="flex justify-between gap-6"><dt>COINS</dt><dd className="font-bold">{activeCoins}</dd></div>
          <div className="flex justify-between gap-6">
            <dt>BREADTH</dt>
            <dd className="font-bold">{gainers}▲ / {losers}▼</dd>
          </div>
        </dl>
      )}
    </div>
  )
}

function TopTiles({ coins }) {
  const navigate = useNavigate()
  const top = coins.slice(0, 4)
  if (!top.length) return null

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {top.map((coin, index) => {
        const positive = coin.change_24h >= 0
        return (
          <button
            key={coin.id}
            type="button"
            onClick={() => navigate(`/coin/${coin.id}`)}
            className={clsx(
              'brut-hover border-3 border-ink p-5 text-left shadow-brut',
              TILE_COLORS[index % TILE_COLORS.length]
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xl font-bold">{coin.symbol}</span>
              <span className="bg-ink px-2 py-0.5 font-mono text-[13px] font-bold text-white">
                {positive ? '+' : ''}{coin.change_24h?.toFixed(2)}%
              </span>
            </div>
            <div className="mt-4 truncate text-3xl font-bold tracking-tight">{formatPrice(coin.price)}</div>
            <div className="mt-3 flex items-center justify-between border-t-2 border-ink pt-2 font-mono text-xs">
              <span>{coin.name}</span>
              <span>MCAP {formatCompact(coin.market_cap)}</span>
            </div>
          </button>
        )
      })}
    </div>
  )
}

export default function DashboardPage() {
  const { coins, loading, error, filter, sortBy, search, setFilter, setSortBy, setSearch } = useMarket()
  const allCoins = useMarketStore((state) => state.coins)
  const [news, setNews] = useState([])
  const [global, setGlobal] = useState(null)
  const [newsLoading, setNewsLoading] = useState(true)

  useEffect(() => {
    fetchNews()
      .then(setNews)
      .catch(() => setNews([]))
      .finally(() => setNewsLoading(false))

    fetchGlobalStats()
      .then(setGlobal)
      .catch(() => setGlobal(null))
  }, [])

  return (
    <div className="animate-slide-up space-y-10">
      <Hero coins={allCoins} global={global} />

      <TopTiles coins={allCoins} />

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
        <section className="min-w-0 border-3 border-ink bg-white shadow-brut-lg lg:col-span-2">
          <div className="border-b-3 border-ink p-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="brut-section-title">All coins</h2>
              <span className="font-mono text-xs">CLICK A ROW FOR DETAILS</span>
            </div>
            <MarketFilters
              search={search}
              onSearch={setSearch}
              filter={filter}
              onFilter={setFilter}
              sortBy={sortBy}
              onSort={setSortBy}
            />
          </div>

          {error ? (
            <div className="flex items-center gap-3 bg-brut-pink p-5">
              <AlertTriangle className="h-5 w-5 flex-shrink-0" strokeWidth={2.5} />
              <div>
                <p className="font-bold">Failed to load market data</p>
                <p className="mt-0.5 font-mono text-xs">{error}</p>
              </div>
            </div>
          ) : (
            <CoinTable coins={coins} loading={loading} />
          )}
        </section>

        <aside className="space-y-6">
          <div className="border-3 border-ink bg-white shadow-brut-lg">
            <h2 className="brut-section-title border-b-3 border-ink px-4 py-3">News</h2>

            {newsLoading ? (
              <div className="p-4">
                <NewsCardSkeletons count={4} />
              </div>
            ) : news.length === 0 ? (
              <p className="p-4 font-mono text-sm">No news available.</p>
            ) : (
              <div>
                {news.map((article) => (
                  <NewsCard key={article.id} article={article} />
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
