import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  ShieldAlert,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useSiteData } from '../../context/SiteDataContext';
import { useToast } from '../../context/ToastContext';
import { AdminNoIndexMeta } from './AdminNoIndexMeta';

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/enquiries', label: 'Enquiries', icon: MessageSquare },
  { to: '/admin/settings', label: 'Website Settings', icon: Settings },
];

export function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { adminUser, isDevPreviewMode, logout } = useAdminAuth();
  const { businessSettings } = useSiteData();
  const { notify } = useToast();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    notify('Signed out of admin session.', 'info');
    navigate('/admin/login', { replace: true });
  }

  const navItemClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-forest-900 text-ivory shadow-xs'
        : 'text-charcoal-soft hover:bg-ivory-deep hover:text-charcoal'
    }`;

  const expiresFormatted = adminUser
    ? new Date(adminUser.expiresAt).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  return (
    <div className="min-h-screen bg-ivory text-charcoal flex">
      <AdminNoIndexMeta />

      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 bg-charcoal/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-ivory-border bg-white transition-all duration-200 lg:static ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${collapsed ? 'lg:w-20' : 'w-64'}`}
      >
        <div className="flex h-16 items-center justify-between border-b border-ivory-border px-4">
          <Link to="/admin" className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest-900 text-gold-400 font-display font-bold">
              AE
            </div>
            {!collapsed ? (
              <div className="min-w-0">
                <p className="text-sm font-semibold text-charcoal truncate">
                  {businessSettings.brandName}
                </p>
                <p className="text-[11px] text-charcoal-muted">Admin Console</p>
              </div>
            ) : null}
          </Link>

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ivory-border text-charcoal-soft hover:bg-ivory cursor-pointer"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ivory-border text-charcoal-soft"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3 overflow-y-auto" aria-label="Admin navigation">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={navItemClass}
                title={collapsed ? item.label : undefined}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed ? <span className="truncate">{item.label}</span> : null}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-ivory-border p-3 space-y-1.5">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-forest-900 hover:bg-forest-50"
            title={collapsed ? 'Public Website' : undefined}
          >
            <ExternalLink className="h-4 w-4 shrink-0" />
            {!collapsed ? <span>View Public Site</span> : null}
          </Link>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed ? <span>Logout</span> : null}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {isDevPreviewMode ? (
          <div className="bg-gold-100 border-b border-gold-500/30 px-4 py-2 text-xs text-charcoal flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 text-gold-600" />
              <span>
                <strong>Development-Only Auth &amp; In-Memory Mock Data:</strong> Production security requires server-side password verification, D1, and permanent object storage.
              </span>
            </div>
            <span className="font-medium text-forest-900">
              Session expires: {expiresFormatted}
            </span>
          </div>
        ) : null}

        <header className="flex h-14 items-center justify-between border-b border-ivory-border bg-white px-4 sm:px-6 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open admin menu"
            className="inline-flex items-center gap-2 rounded-lg border border-ivory-border px-3 py-1.5 text-sm font-medium text-charcoal"
          >
            <Menu className="h-4 w-4" />
            <span>Menu</span>
          </button>
          <span className="text-sm font-semibold text-forest-900">Admin Console</span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
