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

function Header({ children }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <span className="font-mono text-sm font-bold">AI SAYS ↓</span>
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
        <p className="font-mono text-xs">AI analysis is being generated for {coinName}.</p>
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
      </div>

      <p className="mt-5 border-2 border-ink bg-white px-3 py-2 font-mono text-[11px] leading-relaxed">
        AI-generated. Not financial advice. Always DYOR.
      </p>
    </section>
  )
}
