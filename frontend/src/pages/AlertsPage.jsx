import { Shield } from 'lucide-react'
import AlertPanel from '@/components/shared/AlertPanel'

export default function AlertsPage() {
  return (
    <div className="animate-slide-up space-y-8">
      <div>
        <h1 className="text-5xl font-bold uppercase leading-[0.95] tracking-tighter sm:text-6xl">
          Price alerts
        </h1>
        <p className="mt-3 max-w-xl text-lg font-medium">
          Get notified when a coin hits your target price or percentage change.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AlertPanel />
        </div>

        <aside className="border-3 border-ink bg-brut-sky p-5 shadow-brut-lg">
          <div className="mb-2 flex items-center gap-2 font-mono text-sm font-bold uppercase">
            <Shield className="h-4 w-4" strokeWidth={2.5} />
            How alerts work
          </div>
          <p className="font-medium leading-relaxed">
            Alerts are saved on our server and checked against live prices every minute, even when
            this page is closed. When one triggers you get a pop-up in the app and, if you allow it, a
            browser notification. Alerts belong to this browser only.
          </p>
        </aside>
      </div>
    </div>
  )
}
