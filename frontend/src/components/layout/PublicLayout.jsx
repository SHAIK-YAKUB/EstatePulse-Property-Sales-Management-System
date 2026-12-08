import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Building2, Lock, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const PUBLIC_NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/listings', label: 'Properties' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function PublicLayout() {
  const { isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col text-slate-100">
      {/* Top Glass Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060C1D]/80 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 shadow-lg shadow-sky-500/25">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="font-display block text-lg font-bold tracking-tight text-white">
                EstatePulse
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-sky-300/80">
                Luxury Real Estate
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1.5 md:flex">
            {PUBLIC_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'border border-sky-400/30 bg-sky-500/15 text-white'
                      : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Admin Login / Dashboard CTA + Mobile Toggle */}
          <div className="flex items-center gap-3">
            <Link
              to={isAuthenticated ? '/dashboard' : '/login'}
              className="hidden items-center gap-2 rounded-xl border border-sky-400/30 bg-gradient-to-r from-sky-500/20 to-blue-600/20 px-4 py-2 text-sm font-semibold text-sky-100 transition hover:border-sky-400/60 hover:from-sky-500/30 hover:to-blue-600/30 sm:inline-flex"
            >
              <Lock className="h-3.5 w-3.5 text-sky-300" />
              {isAuthenticated ? 'Admin Dashboard' : 'Admin Login'}
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white md:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="border-t border-white/10 bg-[#081024]/95 px-4 py-4 backdrop-blur-2xl md:hidden">
            <nav className="flex flex-col space-y-1.5">
              {PUBLIC_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'border border-sky-400/30 bg-sky-500/15 text-white'
                        : 'text-slate-300 hover:bg-white/[0.06]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to={isAuthenticated ? '/dashboard' : '/login'}
                onClick={() => setMobileOpen(false)}
                className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white"
              >
                <Lock className="h-4 w-4" />
                {isAuthenticated ? 'Admin Dashboard' : 'Admin Login'}
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Main Public Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Public Footer */}
      <footer className="mt-16 border-t border-white/10 bg-[#050A17]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600">
              <Building2 className="h-4 w-4 text-white" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-white">EstatePulse</p>
              <p className="text-xs text-slate-400">
                Curated residential & commercial property portfolio
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
            <Link to="/" className="transition hover:text-sky-300">
              Home
            </Link>
            <Link to="/listings" className="transition hover:text-sky-300">
              Properties
            </Link>
            <Link to="/about" className="transition hover:text-sky-300">
              About
            </Link>
            <Link to="/contact" className="transition hover:text-sky-300">
              Contact
            </Link>
            <Link to="/login" className="transition hover:text-sky-300">
              Admin Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
