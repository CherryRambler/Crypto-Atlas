import clsx from 'clsx'

const STAT_COLORS = ['bg-white', 'bg-brut-sky', 'bg-white', 'bg-brut-lilac', 'bg-white', 'bg-brut-yellow']

function formatCurrency(value, compact = false) {
  if (value === null || value === undefined) return '--'

  if (compact) {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`
    if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: value >= 1 ? 2 : 6,
    maximumFractionDigits: value >= 1 ? 2 : 6,
  }).format(value)
}

function formatNumber(value) {
  if (value === null || value === undefined) return '--'
  if (value >= 1e9) return `${(value / 1e9).toFixed(2)}B`
  if (value >= 1e6) return `${(value / 1e6).toFixed(2)}M`
  if (value >= 1e3) return `${(value / 1e3).toFixed(2)}K`
  return value.toLocaleString()
}

function StatCard({ label, value, highlight, index }) {
  const bg =
    highlight === 'green' ? 'bg-brut-mint' : highlight === 'red' ? 'bg-brut-pink' : STAT_COLORS[index % STAT_COLORS.length]

  return (
    <div className={clsx('border-3 border-ink p-4 shadow-brut', bg)}>
      <div className="font-mono text-xs font-bold uppercase">{label}</div>
      <div className="mt-2 truncate text-xl font-bold tabular-nums tracking-tight">{value}</div>
    </div>
  )
}

function StatSkeleton() {
  return (
    <div className="border-3 border-ink bg-white p-4 shadow-brut">
      <div className="skeleton mb-3 h-3 w-20" />
      <div className="skeleton h-6 w-28" />
    </div>
  )
}

export default function CoinStats({ coin, loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <StatSkeleton key={index} />
        ))}
      </div>
    )
  }

  if (!coin) return null

  const stats = [
    { label: 'Market Cap', value: formatCurrency(coin.market_cap, true) },
    { label: 'Volume 24h', value: formatCurrency(coin.volume, true) },
    {
      label: 'Circulating',
      value: `${formatNumber(coin.circulating_supply)} ${coin.symbol}`,
    },
    {
      label: '24h Change',
      value: `${coin.change_24h >= 0 ? '+' : ''}${coin.change_24h?.toFixed(2)}%`,
      highlight: coin.change_24h >= 0 ? 'green' : 'red',
    },
    { label: 'All-time high', value: formatCurrency(coin.ath) },
    { label: 'FDV', value: formatCurrency(coin.fdv, true) },
  ]

  return (
    <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
      {stats.map((stat, index) => (
        <StatCard key={stat.label} {...stat} index={index} />
      ))}
    </div>
  )
}
