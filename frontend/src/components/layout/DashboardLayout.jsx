import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  ReceiptText,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/properties', label: 'Properties', icon: Building2 },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/sales', label: 'Sales', icon: ReceiptText },
  { to: '/enquiries', label: 'Enquiries', icon: MessageSquare },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const PAGE_HEADERS = {
  '/dashboard': {
    title: 'Executive Dashboard',
    subtitle: 'Real-time portfolio performance, revenue, and activity',
  },
  '/properties': {
    title: 'Property Portfolio',
    subtitle: 'Manage listings, pricing, availability status, and photos',
  },
  '/customers': {
    title: 'Customer Directory',
    subtitle: 'Manage client profiles, contact records, and purchase history',
  },
  '/sales': {
    title: 'Sales & Transactions',
    subtitle: 'Record deals, track payments, and export sales reports',
  },
  '/enquiries': {
    title: 'Visitor Enquiries',
    subtitle: 'Review public property enquiries and track follow-up status',
  },
  '/analytics': {
    title: 'Analytics & Reports',
    subtitle: 'Revenue trends, property type breakdowns, and conversion metrics',
  },
  '/settings': {
    title: 'Profile & Account Settings',
    subtitle: 'Manage your administrator profile and security credentials',
  },
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const pageMeta = PAGE_HEADERS[location.pathname] || {
    title: 'EstatePulse',
    subtitle: 'Property Sales Management System',
  };

  const initials = (user?.fullName || 'Admin')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const handleLogout = () => {
    setProfileMenuOpen(false);
    logout(true);
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen text-slate-100">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/70 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Glass Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-white/10 bg-[#081024]/85 backdrop-blur-2xl transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 shadow-lg shadow-sky-500/25">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="font-display block text-base font-bold tracking-tight text-white">
                EstatePulse
              </span>
              <span className="block text-[11px] font-medium uppercase tracking-widest text-sky-300/80">
                Sales Suite
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Workspace
          </p>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-medium transition-all ${
                  isActive
                    ? 'border border-sky-400/30 bg-gradient-to-r from-sky-500/20 to-blue-600/15 text-white shadow-lg shadow-sky-950/40'
                    : 'border border-transparent text-slate-400 hover:border-white/10 hover:bg-white/[0.05] hover:text-slate-100'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-5 w-5 transition-colors ${
                      isActive ? 'text-sky-400' : 'text-slate-400 group-hover:text-sky-300'
                    }`}
                  />
                  <span>{label}</span>
                  {isActive && (
                    <span className="ml-auto h-2 w-2 rounded-full bg-sky-400 shadow-sm shadow-sky-400" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom Admin Card */}
        <div className="border-t border-white/10 p-4">
          <div className="glass-card rounded-2xl p-3.5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/30 to-blue-600/30 text-sm font-bold text-sky-200 ring-1 ring-sky-400/30">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">{user?.fullName}</p>
                <p className="truncate text-xs text-slate-400">{user?.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-rose-400/30 hover:bg-rose-500/10 hover:text-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="no-print sticky top-0 z-20 border-b border-white/10 bg-[#070E20]/75 px-4 py-3.5 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="font-display text-lg font-bold text-white sm:text-xl">
                  {pageMeta.title}
                </h1>
                <p className="hidden text-xs text-slate-400 sm:block">{pageMeta.subtitle}</p>
              </div>
            </div>

            {/* Right Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.05] px-3 py-1.5 transition hover:border-sky-400/30 hover:bg-white/[0.09]"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 text-xs font-bold text-white">
                  {initials}
                </div>
                <div className="hidden text-left sm:block">
                  <p className="text-xs font-semibold text-white">{user?.fullName}</p>
                  <p className="text-[11px] text-slate-400">{user?.jobTitle || 'Administrator'}</p>
                </div>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>

              {profileMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setProfileMenuOpen(false)}
                  />
                  <div className="glass-panel animate-fade-up absolute right-0 z-20 mt-2 w-56 rounded-2xl p-2">
                    <div className="border-b border-white/10 px-3 py-2.5">
                      <p className="truncate text-sm font-semibold text-white">{user?.fullName}</p>
                      <p className="truncate text-xs text-slate-400">{user?.email}</p>
                    </div>
                    <div className="mt-1.5 space-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          navigate('/settings');
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-slate-200 transition hover:bg-white/10"
                      >
                        <Settings className="h-4 w-4 text-sky-400" />
                        Profile & Settings
                      </button>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-rose-300 transition hover:bg-rose-500/15"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page Outlet */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
