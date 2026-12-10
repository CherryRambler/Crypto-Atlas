import { useEffect, useState } from 'react'
import {
  Bell,
  Trash2,
  Plus,
  X,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Percent,
  DollarSign,
  CheckCircle2,
  Loader2,
  BellRing,
  RotateCcw,
} from 'lucide-react'
import { useAlerts } from '@/hooks/useAlerts'
import { requestNotificationPermission } from '@/store/alertStore'
import { useMarketStore } from '@/store/marketStore'
import clsx from 'clsx'

const ALERT_TYPES = [
  { value: 'price_above', label: 'Price Above', icon: TrendingUp, description: 'Notify when price exceeds target' },
  { value: 'price_below', label: 'Price Below', icon: TrendingDown, description: 'Notify when price drops below target' },
  { value: 'change_above', label: 'Gain Above', icon: Percent, description: 'Notify on % increase threshold' },
  { value: 'change_below', label: 'Loss Below', icon: Percent, description: 'Notify on % decrease threshold' },
]

function EmptyAlerts() {
  return (
    <div className="flex flex-col items-center justify-center border-3 border-dashed border-ink bg-paper py-10 text-center">
      <div className="mb-3 flex h-14 w-14 items-center justify-center border-3 border-ink bg-brut-yellow">
        <Bell className="h-7 w-7" strokeWidth={2.5} />
      </div>
      <p className="mb-1 text-lg font-bold uppercase">No active alerts</p>
      <p className="max-w-[240px] font-mono text-xs">Set a price alert to get notified when a coin hits your target.</p>
    </div>
  )
}

function AlertRow({ alert, onDelete, onRearm }) {
  const typeConfig = ALERT_TYPES.find((type) => type.value === alert.type) || ALERT_TYPES[0]
  const TypeIcon = typeConfig.icon
  const isPriceAlert = alert.type.startsWith('price')
  const isPositive = alert.type.includes('above')

  return (
    <div
      className={clsx(
        'flex items-center gap-4 border-3 border-ink p-3 shadow-brut-sm',
        isPositive ? 'bg-brut-mint' : 'bg-brut-pink'
      )}
    >
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center border-2 border-ink bg-white">
        <TypeIcon className="h-5 w-5" strokeWidth={2.5} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-lg font-bold">{alert.coinSymbol || alert.coinId?.toUpperCase()}</span>
          <span className="brut-tag">{typeConfig.label}</span>
        </div>
        <span className="font-mono text-sm font-bold">
          {isPriceAlert ? '$' : ''}
          {alert.value}
          {isPriceAlert ? '' : '%'}
        </span>
        {alert.triggered ? (
          <p className="mt-1 inline-flex flex-wrap items-center gap-1 border-2 border-ink bg-brut-yellow px-1.5 py-0.5 font-mono text-[11px] font-bold uppercase">
            <BellRing className="h-3 w-3" strokeWidth={2.5} />
            Triggered
            {alert.triggeredPrice != null &&
              ` at $${alert.triggeredPrice.toLocaleString(undefined, { maximumFractionDigits: 6 })}`}
            {alert.triggeredAt && ` · ${new Date(alert.triggeredAt).toLocaleString()}`}
          </p>
        ) : (
          <p className="mt-1 font-mono text-[11px] font-bold uppercase">Watching</p>
        )}
      </div>

      {alert.triggered && (
        <button
          type="button"
          onClick={() => onRearm(alert.id)}
          className="flex h-10 w-10 items-center justify-center border-2 border-ink bg-white hover:bg-ink hover:text-white"
          aria-label="Watch this alert again"
          title="Watch again"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={2.5} />
        </button>
      )}

      <button
        type="button"
        onClick={() => onDelete(alert.id)}
        className="flex h-10 w-10 items-center justify-center border-2 border-ink bg-white hover:bg-ink hover:text-white"
        aria-label="Delete alert"
      >
        <Trash2 className="h-4 w-4" strokeWidth={2.5} />
      </button>
    </div>
  )
}

function SuccessToast({ message, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000)
    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <div role="status" className="animate-slide-up flex items-center gap-2 border-3 border-ink bg-brut-mint px-4 py-3 text-sm font-bold">
      <CheckCircle2 className="h-4 w-4" strokeWidth={2.5} />
      {message}
      <button type="button" onClick={onClose} className="ml-auto" aria-label="Dismiss">
        <X className="h-4 w-4" strokeWidth={3} />
      </button>
    </div>
  )
}

export default function AlertPanel({ preselectedCoin = null }) {
  const { alerts, loading, error, addAlert, removeAlert, rearmAlert, clearError } = useAlerts()
  const coins = useMarketStore((state) => state.coins)
  const loadMarket = useMarketStore((state) => state.loadMarket)

  // The coin dropdown needs the market list; it is only loaded by the
  // dashboard, so load it here when the user opens /alerts directly.
  useEffect(() => {
    if (coins.length === 0) loadMarket()
  }, [coins.length, loadMarket])
  const [form, setForm] = useState({
    coinId: preselectedCoin?.id || '',
    coinSymbol: preselectedCoin?.symbol || '',
    type: 'price_above',
    value: '',
  })
  const [formOpen, setFormOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState(null)

  useEffect(() => {
    if (!preselectedCoin) return
    setForm((current) => ({
      ...current,
      coinId: preselectedCoin.id,
      coinSymbol: preselectedCoin.symbol,
    }))
  }, [preselectedCoin])

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!form.coinId || !form.value) return

    setSubmitting(true)
    // Ask for browser notification permission while we have a user click,
    // so triggered alerts can pop up even when the tab is in the background.
    requestNotificationPermission()
    try {
      // The backend assigns the id; we only send the alert's fields
      await addAlert({
        coinId: form.coinId,
        coinSymbol: form.coinSymbol,
        type: form.type,
        value: Number(form.value),
      })
      setSuccessMessage(`Alert set for ${form.coinSymbol} at ${form.type.includes('price') ? '$' : ''}${form.value}`)
      setForm((current) => ({ ...current, value: '' }))
      setFormOpen(false)
    } catch {
      // Error handled by store
    } finally {
      setSubmitting(false)
    }
  }

  const selectedType = ALERT_TYPES.find((t) => t.value === form.type)

  return (
    <section className="border-3 border-ink bg-white shadow-brut-lg">
      <div className="flex items-center justify-between gap-3 border-b-3 border-ink px-4 py-3">
        <h2 className="brut-section-title">Price alerts</h2>

        <button
          type="button"
          onClick={() => setFormOpen((current) => !current)}
          aria-expanded={formOpen}
          className={clsx('atlas-btn py-2 text-xs', formOpen ? 'atlas-btn-dark' : 'atlas-btn-primary')}
        >
          {formOpen ? <X className="h-4 w-4" strokeWidth={2.5} /> : <Plus className="h-4 w-4" strokeWidth={2.5} />}
          {formOpen ? 'Cancel' : 'New alert'}
        </button>
      </div>

      <div className="space-y-4 p-4">
        {successMessage && <SuccessToast message={successMessage} onClose={() => setSuccessMessage(null)} />}

        {error && (
          <div role="alert" className="flex items-center gap-3 border-3 border-ink bg-brut-pink px-4 py-3 text-sm font-bold">
            <AlertTriangle className="h-4 w-4 flex-shrink-0" strokeWidth={2.5} />
            <span className="flex-1">{error}</span>
            <button type="button" onClick={clearError} aria-label="Dismiss error">
              <X className="h-4 w-4" strokeWidth={3} />
            </button>
          </div>
        )}

        {formOpen && (
          <form onSubmit={handleSubmit} className="space-y-4 border-3 border-ink bg-brut-yellow p-4">
            <div className="space-y-1.5">
              <label htmlFor="alert-coin" className="font-mono text-xs font-bold uppercase">Coin</label>
              <select
                id="alert-coin"
                value={form.coinId}
                onChange={(event) => {
                  const coin = coins.find((item) => item.id === event.target.value)
                  setForm((current) => ({
                    ...current,
                    coinId: event.target.value,
                    coinSymbol: coin?.symbol || '',
                  }))
                }}
                className="atlas-input cursor-pointer"
                required
              >
                <option value="">Choose a coin…</option>
                {coins.map((coin) => (
                  <option key={coin.id} value={coin.id}>
                    {coin.name} ({coin.symbol})
                  </option>
                ))}
              </select>
            </div>

            <fieldset className="space-y-1.5">
              <legend className="mb-1.5 font-mono text-xs font-bold uppercase">Alert type</legend>
              <div className="grid grid-cols-2 gap-2">
                {/* eslint-disable-next-line no-unused-vars */}
                {ALERT_TYPES.map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={form.type === value}
                    onClick={() => setForm((current) => ({ ...current, type: value }))}
                    className={clsx(
                      'flex items-center gap-2 border-2 border-ink px-3 py-2.5 text-xs font-bold uppercase',
                      form.type === value ? 'bg-ink text-white' : 'bg-white hover:bg-paper'
                    )}
                  >
                    <Icon className="h-4 w-4" strokeWidth={2.5} />
                    {label}
                  </button>
                ))}
              </div>
              <p className="font-mono text-[11px]">{selectedType?.description}</p>
            </fieldset>

            <div className="space-y-1.5">
              <label htmlFor="alert-value" className="font-mono text-xs font-bold uppercase">Target value</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                  {form.type.startsWith('price') ? (
                    <DollarSign className="h-4 w-4" strokeWidth={2.5} />
                  ) : (
                    <Percent className="h-4 w-4" strokeWidth={2.5} />
                  )}
                </span>
                <input
                  id="alert-value"
                  type="number"
                  step="any"
                  min="0"
                  value={form.value}
                  onChange={(event) => setForm((current) => ({ ...current, value: event.target.value }))}
                  placeholder="0.00"
                  className="atlas-input pl-10 font-mono"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || submitting || !form.coinId || !form.value}
              className="atlas-btn atlas-btn-dark w-full"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
                  Creating…
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" strokeWidth={2.5} />
                  Create alert
                </>
              )}
            </button>
          </form>
        )}

        <div className="space-y-3">
          {alerts.length === 0 ? (
            <EmptyAlerts />
          ) : (
            alerts.map((alert) => (
              <AlertRow key={alert.id} alert={alert} onDelete={removeAlert} onRearm={rearmAlert} />
            ))
          )}
        </div>
      </div>
    </section>
  )
}
