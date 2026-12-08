import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  Settings,
  ShoppingBag,
  X
} from 'lucide-react';
import { api } from '../services/api.js';

const NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/products', label: 'Produk', icon: Package },
  { to: '/admin/products/new', label: 'Tambah Produk', icon: PlusCircle },
  { to: '/admin/orders', label: 'Pesanan', icon: ShoppingBag },
  { to: '/admin/settings', label: 'Pengaturan', icon: Settings }
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .adminMe()
      .then((res) => {
        if (active) setAdmin(res.admin);
      })
      .catch(() => {
        if (active) navigate('/admin/login', { replace: true });
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleLogout = async () => {
    await api.adminLogout().catch(() => {});
    navigate('/admin/login', { replace: true });
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm font-semibold text-slate-500">Memverifikasi sesi admin...</p>
      </div>
    );
  }

  if (!admin) return null;

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-navy-950 text-slate-200">
      <div>
        <div className="flex items-center justify-between border-b border-navy-800 px-5 py-4">
          <Link to="/admin/dashboard" className="flex items-center gap-2.5">
            <img
              src="/images/logo-indolux.jpg"
              alt="IndoLux"
              className="h-7 rounded bg-white px-1.5 py-0.5 object-contain"
            />
            <span className="text-sm font-extrabold tracking-tight text-white">Admin Panel</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded p-1 text-slate-400 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1 px-3 py-4">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/admin/products'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-electric-500 text-navy-950'
                    : 'text-slate-300 hover:bg-navy-900 hover:text-white'
                }`
              }
            >
              <item.icon className="h-4 w-4" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-navy-800 p-4 space-y-3">
        <div className="px-2">
          <p className="truncate text-xs font-bold text-white">{admin.name}</p>
          <p className="truncate text-[11px] text-slate-400">{admin.email}</p>
        </div>

        <Link
          to="/"
          target="_blank"
          rel="noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-navy-700 bg-navy-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-navy-800"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span>Lihat Toko</span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-rose-600/20 px-3 py-2 text-xs font-bold text-rose-300 hover:bg-rose-600/30"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64">{sidebarContent}</div>
          <div className="flex-1 bg-navy-950/50" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg border border-slate-200 p-2 text-navy-900"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-sm font-extrabold text-navy-900">IndoLux Admin</span>
          <div className="w-9" />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
