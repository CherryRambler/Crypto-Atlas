import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'

export default function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-paper font-body text-ink antialiased">
      <Navbar />

      <main className="flex-1">
        <div className="mx-auto max-w-screen-xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <Outlet />
        </div>
      </main>

      <footer className="border-t-3 border-ink bg-white">
        <div className="mx-auto flex max-w-screen-xl flex-wrap items-center justify-between gap-2 px-4 py-4 font-mono text-xs sm:px-6 lg:px-8">
          <span className="font-bold">CRYPTO✶ATLAS</span>
          <span>Not financial advice. DYOR.</span>
        </div>
      </footer>
    </div>
  )
}
