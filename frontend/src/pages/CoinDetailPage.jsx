import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Bell, X } from 'lucide-react'
import clsx from 'clsx'
import { useCoin } from '@/hooks/useCoin'
import PriceChart from '@/components/coin/PriceChart'
import CoinStats from '@/components/coin/CoinStats'
import AIInsights from '@/components/shared/AIInsights'
import AlertPanel from '@/components/shared/AlertPanel'

function formatCurrency(value) {
  if (value === null || value === undefined) return '--'

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: value >= 1 ? 2 : 6,
    maximumFractionDigits: value >= 1 ? 2 : 6,
  }).format(value)
}

function CoinHeaderSkeleton() {
  return (
    <div className="flex items-center gap-4">
      <div className="skeleton h-16 w-16 rounded-full" />
      <div className="space-y-2">
        <div className="skeleton h-8 w-40" />
        <div className="skeleton h-4 w-24" />
      </div>
      <div className="ml-auto space-y-2">
        <div className="skeleton h-10 w-44" />
        <div className="skeleton h-5 w-24" />
      </div>
    </div>
  )
}

export default function CoinDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    coin,
    insights,
    timeframe,
    loading,
    chartLoading,
    insightsLoading,
    error,
    switchTimeframe,
  } = useCoin(id)
  const [alertsOpen, setAlertsOpen] = useState(false)

  if (error) {
    return (
      <div className="mx-auto max-w-lg border-3 border-ink bg-brut-pink p-8 text-center shadow-brut-lg">
        <p className="mb-2 text-2xl font-bold uppercase">Failed to load coin data</p>
        <p className="mb-6 font-mono text-sm">{error}</p>
        <button onClick={() => navigate(-1)} className="atlas-btn">
          <ArrowLeft className="h-4 w-4" strokeWidth={2.5} /> Go back
        </button>
      </div>
    )
  }

  const isPositive = coin?.change_24h >= 0

  return (
    <div className="animate-slide-up space-y-8">
      <button onClick={() => navigate(-1)} className="atlas-btn py-2 text-xs">
        <ArrowLeft className="h-4 w-4" strokeWidth={2.5} />
        Back to market
      </button>

      <div className="border-3 border-ink bg-white p-6 shadow-brut-lg">
        {loading ? (
          <CoinHeaderSkeleton />
        ) : coin ? (
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-4">
              <img
                src={coin.logo}
                alt=""
                className="h-16 w-16 rounded-full border-3 border-ink bg-white"
                onError={(event) => {
                  event.currentTarget.style.display = 'none'
                }}
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-4xl font-bold uppercase tracking-tighter">{coin.name}</h1>
                  {coin.trending && <span className="brut-tag bg-brut-yellow">Trending</span>}
                </div>
                <span className="font-mono text-sm">
                  #{coin.rank} / {coin.symbol}
                </span>
              </div>
            </div>

            <div className="ml-auto text-right">
              <p className="font-mono text-3xl font-bold tabular-nums">{formatCurrency(coin.price)}</p>
              <span
                className={clsx(
                  'change-pill mt-1',
                  isPositive ? 'change-pill-positive' : 'change-pill-negative'
                )}
              >
                {isPositive ? '▲ +' : '▼ '}
                {coin.change_24h?.toFixed(2)}% 24H
              </span>
            </div>

            <button
              onClick={() => setAlertsOpen((current) => !current)}
              aria-expanded={alertsOpen}
              className={clsx('atlas-btn', alertsOpen ? 'atlas-btn-dark' : 'atlas-btn-primary')}
            >
              {alertsOpen ? <X className="h-4 w-4" strokeWidth={2.5} /> : <Bell className="h-4 w-4" strokeWidth={2.5} />}
              {alertsOpen ? 'Close' : 'Set alert'}
            </button>
          </div>
        ) : null}
      </div>

      {alertsOpen && coin && (
        <div className="animate-slide-up">
          <AlertPanel preselectedCoin={coin} />
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
        <div className="min-w-0 space-y-8 lg:col-span-2">
          <PriceChart
            chartData={coin?.chartData || []}
            timeframe={timeframe}
            onTimeframeChange={switchTimeframe}
            loading={loading || chartLoading}
          />
          <CoinStats coin={coin} loading={loading} />
        </div>

        <div>
          <AIInsights
            insights={insights}
            loading={insightsLoading}
            coinName={coin?.name || 'this coin'}
          />
        </div>
      </div>
    </div>
  )
}
