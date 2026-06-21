import { Link, useLocation } from 'react-router-dom'
import { Search, LayoutGrid, Activity, Layers, AlertTriangle, Settings } from 'lucide-react'

const NAV = [
  { to: '/',            label: 'Home',        icon: Search       },
  { to: '/collections', label: 'Collections', icon: LayoutGrid   },
  { to: '/analyzer',   label: 'Analyzer',    icon: Activity     },
  { to: '/patterns',   label: 'Patterns',    icon: Layers       },
  { to: '/anomalies',  label: 'Anomalies',   icon: AlertTriangle},
  { to: '/settings',   label: 'Settings',    icon: Settings     },
]

export default function Navbar() {
  const { pathname } = useLocation()

  return (
    <nav className="sticky top-0 z-50 border-b border-cs-border bg-cs-surface/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-14">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 rounded bg-cs-orange flex items-center justify-center text-white font-bold text-sm">
            F
          </div>
          <span className="font-bold text-cs-text text-sm tracking-wide hidden sm:block">
            FLOAT<span className="text-cs-orange">LENS</span>
          </span>
        </Link>

        {/* Links */}
        <div className="flex items-center gap-1">
          {NAV.map(({ to, label, icon: Icon }) => {
            const active = pathname === to || (to !== '/' && pathname.startsWith(to))
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium transition-all ${
                  active
                    ? 'bg-cs-orange/15 text-cs-orange'
                    : 'text-cs-subtle hover:text-cs-text hover:bg-cs-muted'
                }`}
              >
                <Icon size={14} />
                <span className="hidden md:block">{label}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
