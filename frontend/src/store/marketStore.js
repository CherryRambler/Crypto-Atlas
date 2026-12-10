import { create } from 'zustand'
import { fetchMarket } from '@/services/api'

export const useMarketStore = create((set, get) => ({
  coins: [],
  loading: false,      // true only for the very first load (shows skeleton)
  refreshing: false,   // true during background polls (table stays visible)
  error: null,
  lastFetched: null,

  // Filter & sort state
  filter: 'all',
  sortBy: 'market_cap',
  sortDir: 'desc',
  search: '',

  setFilter: (filter) => set({ filter }),
  setSortBy: (sortBy) =>
    set((s) => ({
      sortBy,
      sortDir: s.sortBy === sortBy && s.sortDir === 'desc' ? 'asc' : 'desc',
    })),
  setSearch: (search) => set({ search }),

  loadMarket: async () => {
    const { coins: current, refreshing, loading } = get()
    if (refreshing || loading) return // a request is already running

    // Only show the skeleton when there is nothing to show yet; later polls
    // refresh in the background so the table doesn't flash every 30 s.
    if (current.length === 0) set({ loading: true, error: null })
    else set({ refreshing: true })

    try {
      const coins = await fetchMarket()
      set({ coins, loading: false, refreshing: false, error: null, lastFetched: Date.now() })
    } catch (err) {
      // Keep showing the last good data if we have it; only surface the
      // error as a full failure when there is nothing on screen.
      set({
        loading: false,
        refreshing: false,
        error: current.length === 0 ? err.message : null,
        refreshError: current.length === 0 ? null : err.message,
      })
    }
  },

  // Derived: filtered + sorted + searched coins
  getVisibleCoins: () => {
    const { coins, filter, sortBy, sortDir, search } = get()
    let result = [...coins]

    // Search
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(
        (c) => c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q)
      )
    }

    // Filter
    if (filter === 'gainers') result = result.filter((c) => c.change_24h > 0)
    if (filter === 'losers')  result = result.filter((c) => c.change_24h < 0)
    if (filter === 'trending') result = result.filter((c) => c.trending)

    // Sort
    result.sort((a, b) => {
      const field = sortBy === 'change_24h' ? 'change_24h' : sortBy === 'price' ? 'price' : sortBy === 'volume' ? 'volume' : 'market_cap'
      return sortDir === 'desc' ? b[field] - a[field] : a[field] - b[field]
    })

    return result
  },
}))
