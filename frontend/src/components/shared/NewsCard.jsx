import { ArrowUpRight } from 'lucide-react'
import clsx from 'clsx'

function NewsCardSkeleton() {
  return (
    <div className="space-y-2 border-b-2 border-ink pb-4 last:border-0">
      <div className="skeleton h-3 w-28" />
      <div className="skeleton h-4 w-full" />
      <div className="skeleton h-4 w-3/4" />
    </div>
  )
}

export function NewsCardSkeletons({ count = 5 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <NewsCardSkeleton key={i} />
      ))}
    </div>
  )
}

export default function NewsCard({ article, featured = false }) {
  const { title, source, time, summary, url, tag, image } = article

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={clsx(
        'group block border-b-2 border-ink px-4 py-3 transition-colors duration-75 last:border-b-0 hover:bg-brut-yellow',
        featured && 'border-3 bg-white p-5 shadow-brut'
      )}
    >
      {image && featured && (
        <img src={image} alt="" className="mb-3 h-32 w-full border-2 border-ink object-cover" />
      )}

      <div className="flex flex-wrap items-center gap-x-2 font-mono text-xs uppercase">
        <span className="font-bold">{source}</span>
        {time && <span>/ {time}</span>}
        {tag && <span className="brut-tag">#{tag}</span>}
      </div>

      <h3 className={clsx('mt-1 font-bold leading-snug line-clamp-2', featured ? 'text-lg' : 'text-[15px]')}>
        {title}
        <ArrowUpRight
          className="ml-1 inline-block h-4 w-4 transition-transform duration-100 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          strokeWidth={2.5}
          aria-hidden="true"
        />
      </h3>

      {summary && (
        <p className={clsx('mt-1 leading-relaxed text-atlas-sub line-clamp-2', featured ? 'text-sm' : 'text-[13px]')}>
          {summary}
        </p>
      )}
    </a>
  )
}

// Grid layout component for multiple cards
export function NewsGrid({ articles, featuredCount = 1 }) {
  const featured = articles.slice(0, featuredCount)
  const regular = articles.slice(featuredCount)

  return (
    <div className="space-y-6">
      {featured.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2">
          {featured.map((article) => (
            <NewsCard key={article.url} article={article} featured />
          ))}
        </div>
      )}

      <div className="border-3 border-ink bg-white shadow-brut">
        {regular.map((article) => (
          <NewsCard key={article.url} article={article} />
        ))}
      </div>
    </div>
  )
}
