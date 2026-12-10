import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { format } from 'date-fns'
import clsx from 'clsx'
import { TIMEFRAMES } from '@/constants'

const INK = '#000000'

function formatUsd(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: value >= 1 ? 2 : 6,
    maximumFractionDigits: value >= 1 ? 2 : 6,
  }).format(value)
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div className="border-3 border-ink bg-white px-3 py-2 font-mono shadow-brut-sm">
      <div className="text-xs">{label && format(new Date(label), 'MMM d, yyyy HH:mm')}</div>
      <div className="text-base font-bold tabular-nums">{formatUsd(payload[0].value)}</div>
    </div>
  )
}

function tickFormatter(timeframe) {
  return (value) => {
    if (!value) return ''

    try {
      const date = new Date(value)
      if (timeframe === '24h') return format(date, 'HH:mm')
      if (timeframe === '7d') return format(date, 'EEE')
      if (timeframe === '30d') return format(date, 'MMM d')
      return format(date, 'MMM yy')
    } catch {
      return ''
    }
  }
}

function TimeframeButton({ label, value, timeframe, onClick, loading }) {
  const isActive = timeframe === value

  return (
    <button
      type="button"
      onClick={() => onClick(value)}
      disabled={loading}
      aria-pressed={isActive}
      className={clsx(
        'border-2 border-ink px-3 py-1 font-mono text-xs font-bold',
        'disabled:cursor-not-allowed disabled:opacity-50',
        isActive ? 'bg-ink text-white' : 'bg-white hover:bg-brut-yellow'
      )}
    >
      {label}
    </button>
  )
}

export default function PriceChart({ chartData = [], timeframe, onTimeframeChange, loading }) {
  const isPositive =
    chartData.length >= 2 && chartData[chartData.length - 1].price >= chartData[0].price
  const fillColor = isPositive ? '#7CF29C' : '#FF8FB8'

  const priceChange =
    chartData.length >= 2
      ? ((chartData[chartData.length - 1].price - chartData[0].price) / chartData[0].price) * 100
      : 0

  return (
    <section className="border-3 border-ink bg-white shadow-brut-lg">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-3 border-ink px-4 py-3">
        <div className="flex items-center gap-3">
          <h2 className="brut-section-title">Price chart</h2>
          {!loading && chartData.length >= 2 && (
            <span className={clsx('change-pill', isPositive ? 'change-pill-positive' : 'change-pill-negative')}>
              {priceChange >= 0 ? '+' : ''}
              {priceChange.toFixed(2)}%
            </span>
          )}
        </div>

        <div className="flex gap-2">
          {TIMEFRAMES.map(({ label, value }) => (
            <TimeframeButton
              key={value}
              label={label}
              value={value}
              timeframe={timeframe}
              onClick={onTimeframeChange}
              loading={loading}
            />
          ))}
        </div>
      </div>

      <div className="p-4">
        {loading ? (
          <div className="skeleton h-[280px] w-full" />
        ) : chartData.length < 2 ? (
          // Both chart sources (Binance, CryptoCompare) had no data for this coin
          <div className="flex h-[280px] flex-col items-center justify-center border-2 border-dashed border-ink bg-paper text-center">
            <p className="text-lg font-bold uppercase">Price history unavailable</p>
            <p className="mt-1 max-w-xs font-mono text-xs">
              No chart source currently lists this coin. Live price and stats are still shown.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={chartData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={INK} strokeOpacity={0.15} />

              <XAxis
                dataKey="timestamp"
                tickFormatter={tickFormatter(timeframe)}
                tick={{ fontSize: 11, fill: INK, fontFamily: 'Space Mono, monospace', fontWeight: 700 }}
                axisLine={{ stroke: INK, strokeWidth: 2 }}
                tickLine={false}
                interval="preserveStartEnd"
                minTickGap={50}
                dy={8}
              />

              <YAxis
                domain={['auto', 'auto']}
                tickFormatter={(value) => {
                  if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`
                  if (value >= 1000) return `$${(value / 1000).toFixed(1)}k`
                  if (value >= 1) return `$${value.toFixed(0)}`
                  return `$${value.toFixed(4)}`
                }}
                tick={{ fontSize: 11, fill: INK, fontFamily: 'Space Mono, monospace', fontWeight: 700 }}
                axisLine={false}
                tickLine={false}
                width={70}
                orientation="right"
              />

              <Tooltip
                content={<ChartTooltip />}
                cursor={{ stroke: INK, strokeWidth: 2, strokeDasharray: '4 4' }}
              />

              <Area
                type="linear"
                dataKey="price"
                stroke={INK}
                strokeWidth={3}
                fill={fillColor}
                fillOpacity={0.6}
                dot={false}
                activeDot={{ r: 6, fill: '#FFE14D', stroke: INK, strokeWidth: 3 }}
                animationDuration={500}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  )
}
