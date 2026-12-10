import { Search, X, ChevronDown } from 'lucide-react'
import clsx from 'clsx'
import { MARKET_FILTERS, SORT_OPTIONS } from '@/constants'

const FILTER_COLORS = {
  all: 'bg-ink text-white',
  gainers: 'bg-brut-mint',
  losers: 'bg-brut-pink',
  trending: 'bg-brut-yellow',
}

function FilterButton({ label, value, filter, onClick }) {
  const isActive = filter === value

  return (
    <button
      type="button"
      onClick={() => onClick(value)}
      aria-pressed={isActive}
      className={clsx(
        'whitespace-nowrap border-2 border-ink px-3 py-1.5 text-[13px] font-bold uppercase',
        'transition-[transform,box-shadow] duration-100',
        isActive
          ? clsx(FILTER_COLORS[value] || 'bg-ink text-white', 'translate-x-[2px] translate-y-[2px]')
          : 'bg-white shadow-brut-sm hover:-translate-x-px hover:-translate-y-px'
      )}
    >
      {label}
    </button>
  )
}

export default function MarketFilters({ search, onSearch, filter, onFilter, sortBy, onSort }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <label className="relative block flex-1 sm:max-w-xs">
        <span className="sr-only">Search coins</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" strokeWidth={2.5} />
        <input
          type="text"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search coins…"
          className="atlas-input pl-9 pr-9"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearch('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 border-2 border-ink bg-white p-0.5 hover:bg-brut-pink"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" strokeWidth={3} />
          </button>
        )}
      </label>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide sm:pb-0">
        {MARKET_FILTERS.map(({ label, value }) => (
          <FilterButton key={value} label={label} value={value} filter={filter} onClick={onFilter} />
        ))}
      </div>

      <label className="relative block min-w-[170px]">
        <span className="sr-only">Sort by</span>
        <select
          value={sortBy}
          onChange={(event) => onSort(event.target.value)}
          className="atlas-input cursor-pointer appearance-none py-2 pr-9 text-sm font-bold uppercase"
        >
          {SORT_OPTIONS.map(({ label, value }) => (
            <option key={value} value={value}>
              Sort: {label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2" strokeWidth={3} />
      </label>
    </div>
  )
}
