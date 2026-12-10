import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, Bell, Menu, X } from 'lucide-react'
import clsx from 'clsx'

const NAV_LINKS = [
  { to: '/', label: 'Markets', icon: LayoutDashboard },
  { to: '/alerts', label: 'Alerts', icon: Bell },
]

function NavLink({ link, isActive, onClick, block = false }) {
  const Icon = link.icon

  return (
    <Link
      to={link.to}
      onClick={onClick}
      aria-current={isActive ? 'page' : undefined}
      className={clsx(
        'flex items-center gap-2 border-3 border-ink px-4 py-2 text-sm font-bold uppercase',
        'transition-[transform,box-shadow] duration-100',
        block && 'justify-center',
        isActive
          ? 'bg-ink text-brut-yellow'
          : 'bg-white text-ink shadow-brut-sm hover:-translate-x-px hover:-translate-y-px hover:shadow-[4px_4px_0_0_#000] active:translate-x-[3px] active:translate-y-[3px] active:shadow-brut-none'
      )}
    >
      <Icon className="h-4 w-4" strokeWidth={2.5} />
      {link.label}
    </Link>
  )
}

function LiveBadge() {
  return (
    <span className="flex items-center gap-2 border-3 border-ink bg-brut-mint px-3 py-1.5 font-mono text-xs font-bold">
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full animate-ping bg-ink opacity-60" />
        <span className="relative inline-flex h-2.5 w-2.5 bg-ink" />
      </span>
      LIVE
    </span>
  )
}

export default function Navbar() {
  const { pathname } = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b-3 border-ink bg-brut-yellow">
      <div className="mx-auto flex h-20 max-w-screen-xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="font-display text-2xl font-bold tracking-tighter sm:text-[28px]">
          CRYPTO✶ATLAS
        </Link>

        <nav className="hidden items-center gap-3 md:flex" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} link={link} isActive={pathname === link.to} />
          ))}
          <LiveBadge />
        </nav>

        <button
          className={clsx(
            'border-3 border-ink p-2 md:hidden',
            mobileOpen ? 'bg-ink text-brut-yellow' : 'bg-white shadow-brut-sm'
          )}
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <nav className="border-t-3 border-ink bg-brut-yellow px-4 pb-5 pt-4 md:hidden" aria-label="Mobile">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                link={link}
                block
                isActive={pathname === link.to}
                onClick={() => setMobileOpen(false)}
              />
            ))}
            <div className="flex justify-center">
              <LiveBadge />
            </div>
          </div>
        </nav>
      )}
    </header>
  )
}
