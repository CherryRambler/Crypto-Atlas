import { useNavigate } from 'react-router-dom'
import { Search, Flame } from 'lucide-react'
import clsx from 'clsx'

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
    minimumFractionDigits: value >= 1 ? 2 : 4,
    maximumFractionDigits: value >= 1 ? 2 : 6,
  }).format(value)
}

export function ChangePill({ value }) {
  const isPositive = value >= 0

  return (
    <span className={clsx('change-pill', isPositive ? 'change-pill-positive' : 'change-pill-negative')}>
      {isPositive ? '▲ +' : '▼ -'}
      {Math.abs(value ?? 0).toFixed(2)}%
    </span>
  )
}

function SkeletonRow({ index }) {
  return (
    <tr className="border-t-2 border-ink">
      {[30, 160, 100, 80, 100, 110].map((width, cellIndex) => (
        <td key={cellIndex} className="px-4 py-4">
          <div
            className="skeleton h-4"
            style={{ width, animationDelay: `${index * 50 + cellIndex * 20}ms` }}
          />
        </td>
      ))}
    </tr>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center border-3 border-ink bg-brut-yellow shadow-brut-sm">
        <Search className="h-8 w-8" strokeWidth={2.5} />
      </div>
      <h3 className="mb-1 text-lg font-bold uppercase">No coins found</h3>
      <p className="font-mono text-xs">Try adjusting your search or filters</p>
    </div>
  )
}

const HEADINGS = [
  { key: 'rank', label: '#', align: 'left' },
  { key: 'name', label: 'Coin', align: 'left' },
  { key: 'price', label: 'Price', align: 'right' },
  { key: 'change', label: '24H', align: 'right' },
  { key: 'marketCap', label: 'Mkt cap', align: 'right' },
  { key: 'volume', label: 'Volume', align: 'right' },
]

export default function CoinTable({ coins, loading }) {
  const navigate = useNavigate()

  if (!loading && !coins.length) {
    return <EmptyState />
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] font-mono text-sm">
        <thead>
          <tr className="text-xs uppercase">
            {HEADINGS.map((heading) => (
              <th
                key={heading.key}
                scope="col"
                className={clsx(
                  'px-4 py-3 font-bold',
                  heading.align === 'left' ? 'text-left' : 'text-right'
                )}
              >
                {heading.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {loading
            ? Array.from({ length: 8 }).map((_, index) => <SkeletonRow key={index} index={index} />)
            : coins.map((coin) => (
                <tr
                  key={coin.id}
                  onClick={() => navigate(`/coin/${coin.id}`)}
                  className="cursor-pointer border-t-2 border-ink transition-colors duration-75 hover:bg-brut-yellow"
                >
                  <td className="px-4 py-3 text-left">{coin.rank}</td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={coin.logo}
                        alt=""
                        className="h-8 w-8 flex-shrink-0 rounded-full border-2 border-ink bg-white object-cover"
                        onError={(event) => {
                          event.currentTarget.style.visibility = 'hidden'
                        }}
                      />
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          navigate(`/coin/${coin.id}`)
                        }}
                        className="flex flex-wrap items-center gap-x-2 text-left font-body"
                      >
                        <span className="font-bold">{coin.name}</span>
                        <span className="font-mono text-xs">{coin.symbol}</span>
                        {coin.trending && (
                          <span className="brut-tag bg-brut-yellow">
                            <Flame className="h-3 w-3" strokeWidth={2.5} /> Hot
                          </span>
                        )}
                      </button>
                    </div>
                  </td>

                  <td className="px-4 py-3 text-right font-bold tabular-nums">{formatCurrency(coin.price)}</td>

                  <td className="px-4 py-3 text-right">
                    <ChangePill value={coin.change_24h} />
                  </td>

                  <td className="px-4 py-3 text-right tabular-nums">{formatCurrency(coin.market_cap, true)}</td>

                  <td className="px-4 py-3 text-right tabular-nums">{formatCurrency(coin.volume, true)}</td>
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  )
}
