import { useState } from 'react'
import { TrendingUp, TrendingDown, Minus, Zap, AlertTriangle, Brain } from 'lucide-react'
import clsx from 'clsx'

const SENTIMENT_CONFIG = {
  bullish: { label: 'Bullish', icon: TrendingUp, bg: 'bg-brut-mint' },
  bearish: { label: 'Bearish', icon: TrendingDown, bg: 'bg-brut-pink' },
  neutral: { label: 'Neutral', icon: Minus, bg: 'bg-brut-yellow' },
}

function InsightSkeleton() {
  return (
    <div className="space-y-3">
      {[100, 90, 80, 85, 75].map((width, index) => (
        <div key={index} className="skeleton h-3" style={{ width: `${width}%` }} />
      ))}
      <div className="skeleton mt-4 h-20" />
    </div>
  )
}

function SentimentBadge({ sentiment }) {
  const config = SENTIMENT_CONFIG[sentiment] || SENTIMENT_CONFIG.neutral
  const Icon = config.icon

  return (
    <span className={clsx('flex items-center gap-1.5 border-2 border-ink px-2 py-1 font-mono text-xs font-bold uppercase', config.bg)}>
      <Icon className="h-3.5 w-3.5" strokeWidth={3} />
      {config.label}
    </span>
  )
}

// eslint-disable-next-line no-unused-vars
function InsightBlock({ title, content, icon: Icon }) {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <div className="border-t-2 border-ink pt-4">
      <h3 className="mb-1.5 flex items-center gap-2 font-mono text-xs font-bold uppercase">
        <Icon className="h-4 w-4" strokeWidth={2.5} />
        {title}
      </h3>
      <p className={clsx('text-[15px] font-medium leading-relaxed', !isExpanded && 'line-clamp-3')}>{content}</p>

      {content.length > 120 && (
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="mt-2 font-mono text-xs font-bold uppercase underline decoration-2 underline-offset-4 hover:bg-white"
        >
          {isExpanded ? 'Show less' : 'Read more'}
        </button>
      )}
    </div>
  )
}

function fmtUsd(v) {
  if (v == null) return '--'
  return `$${v.toLocaleString(undefined, { maximumSignificantDigits: 6 })}`
}

/** RSI, moving averages and volatility computed by the backend. */
function IndicatorGrid({ insights }) {
  const { indicators, riskLevel, score } = insights
  const rsiValue = indicators.rsi14
  const items = [
    {
      label: 'RSI (14)',
      value: rsiValue == null ? '--' : rsiValue.toFixed(0),
      hint: rsiValue == null ? '' : rsiValue >= 70 ? 'Overbought' : rsiValue <= 30 ? 'Oversold' : 'Neutral',
    },
    { label: '20-day avg', value: fmtUsd(indicators.sma20) },
    { label: '50-day avg', value: fmtUsd(indicators.sma50) },
    {
      label: 'Volatility 30d',
      value: indicators.volatility30d == null ? '--' : `${indicators.volatility30d.toFixed(0)}%`,
      hint: riskLevel && riskLevel !== 'unknown' ? `${riskLevel} risk` : '',
    },
  ]

  return (
    <div className="border-t-2 border-ink pt-4">
      <div className="mb-2 flex items-center justify-between font-mono text-xs font-bold uppercase">
        <span>Key indicators</span>
        {typeof score === 'number' && (
          <span>
            Score {score >= 0 ? '+' : ''}
            {score}
          </span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {items.map((item) => (
          <div key={item.label} className="border-2 border-ink bg-white px-3 py-2">
            <p className="font-mono text-[11px] font-bold uppercase">{item.label}</p>
            <p className="font-mono text-base font-bold">{item.value}</p>
            {item.hint && <p className="font-mono text-[10px] uppercase">{item.hint}</p>}
          </div>
        ))}
      </div>
    </div>
  )
}

function Header({ children }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <span className="font-mono text-sm font-bold">SIGNALS SAY ↓</span>
      {children}
    </div>
  )
}

export default function AIInsights({ insights, loading, coinName }) {
  if (loading) {
    return (
      <section className="border-3 border-ink bg-brut-sky p-5 shadow-brut-lg">
        <Header>
          <span className="font-mono text-xs">THINKING…</span>
        </Header>
        <InsightSkeleton />
      </section>
    )
  }

  if (!insights) {
    return (
      <section className="border-3 border-ink bg-brut-sky p-6 text-center shadow-brut-lg">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center border-3 border-ink bg-white">
          <Brain className="h-7 w-7" strokeWidth={2.5} />
        </div>
        <h3 className="mb-1 text-lg font-bold uppercase">No insights yet</h3>
        <p className="font-mono text-xs">Analysis for {coinName} isn&apos;t available right now.</p>
      </section>
    )
  }

  const sentiment = insights.sentiment || 'neutral'

  return (
    <section className="border-3 border-ink bg-brut-sky p-5 shadow-brut-lg">
      <Header>
        <SentimentBadge sentiment={sentiment} />
      </Header>

      <div className="space-y-4">
        {insights.movement && (
          <InsightBlock title={`Why is ${coinName} moving?`} content={insights.movement} icon={Zap} />
        )}
        {insights.trend && <InsightBlock title="Trend summary" content={insights.trend} icon={TrendingUp} />}
        {insights.risk && <InsightBlock title="Risk check" content={insights.risk} icon={AlertTriangle} />}
        {insights.indicators && <IndicatorGrid insights={insights} />}
      </div>

      <p className="mt-5 border-2 border-ink bg-white px-3 py-2 font-mono text-[11px] leading-relaxed">
        Automated, rule-based analysis. Not financial advice. Always DYOR.
      </p>
    </section>
  )
}
