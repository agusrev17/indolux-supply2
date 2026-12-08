import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Phone, Search, ShoppingCart, X, ChevronDown } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { buildWhatsAppUrl, PRODUCT_CATEGORIES } from '../utils/format.js';

export default function Header() {
  const { summary, setIsDrawerOpen } = useCart();
  const settings = useSettings();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/katalog?search=${encodeURIComponent(q)}` : '/katalog');
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      {/* Top Info Bar */}
      <div className="bg-navy-900 text-xs text-slate-200">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 sm:px-6 lg:px-8">
          <p className="truncate font-medium">
            {settings.businessName} — Perlengkapan Listrik Lengkap, Original &amp; Bergaransi
          </p>
          <div className="hidden items-center gap-4 sm:flex">
            <a
              href={buildWhatsAppUrl(settings.whatsapp, 'Halo IndoLux Supply, saya ingin bertanya tentang produk.')}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-electric-400 transition-colors hover:text-white"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>WA: {settings.whatsapp}</span>
            </a>
            <span className="text-slate-500">|</span>
            <span>{settings.operationalHours}</span>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-3 focus:outline-none">
          <img
            src="/images/logo-indolux.jpg"
            alt="IndoLux Supply Logo"
            className="h-9 w-auto rounded object-contain"
          />
          <div className="hidden sm:block">
            <span className="block text-sm font-extrabold tracking-tight text-navy-900">
              {settings.brandName}
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Electrical Supply &amp; Distribution
            </span>
          </div>
        </Link>

        {/* Desktop Search */}
        <form onSubmit={handleSearch} className="hidden max-w-md flex-1 md:flex">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari lampu LED, sakelar, steker, MCB, kabel..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm text-charcoal-900 placeholder-slate-400 transition focus:border-navy-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-900/10"
            />
          </div>
        </form>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-6 lg:flex">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `text-sm font-semibold transition-colors ${
                isActive ? 'text-navy-900' : 'text-slate-600 hover:text-navy-900'
              }`
            }
          >
            Beranda
          </NavLink>

          <div
            className="relative"
            onMouseEnter={() => setCategoryMenuOpen(true)}
            onMouseLeave={() => setCategoryMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCategoryMenuOpen((v) => !v)}
              className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 transition-colors hover:text-navy-900"
            >
              <span>Kategori</span>
              <ChevronDown className="h-4 w-4" />
            </button>

            <AnimatePresence>
              {categoryMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.15 }}
                  className="absolute left-0 top-full mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-elevated"
                >
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <Link
                      key={cat}
                      to={`/katalog?category=${encodeURIComponent(cat)}`}
                      onClick={() => setCategoryMenuOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm font-medium text-charcoal-800 transition-colors hover:bg-slate-50 hover:text-navy-900"
                    >
                      {cat}
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <NavLink
            to="/katalog"
            className={({ isActive }) =>
              `text-sm font-semibold transition-colors ${
                isActive ? 'text-navy-900' : 'text-slate-600 hover:text-navy-900'
              }`
            }
          >
            Katalog
          </NavLink>

          <NavLink
            to="/kontak"
            className={({ isActive }) =>
              `text-sm font-semibold transition-colors ${
                isActive ? 'text-navy-900' : 'text-slate-600 hover:text-navy-900'
              }`
            }
          >
            Kontak
          </NavLink>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            aria-label="Buka keranjang belanja"
            className="relative inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-navy-900 transition hover:border-navy-900/30 hover:bg-slate-50 active:scale-[0.98]"
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Keranjang</span>
            {summary.totalItems > 0 && (
              <motion.span
                key={summary.totalItems}
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-electric-500 px-1.5 text-xs font-bold text-navy-950 tabular-nums"
              >
                {summary.totalItems}
              </motion.span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-navy-900 lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-slate-200 bg-white lg:hidden"
          >
            <div className="space-y-4 px-4 py-4">
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari produk listrik..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-navy-700 focus:bg-white focus:outline-none"
                  />
                </div>
              </form>

              <div className="flex flex-col space-y-1">
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-50"
                >
                  Beranda
                </Link>
                <Link
                  to="/katalog"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-50"
                >
                  Semua Produk
                </Link>
                <Link
                  to="/kontak"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-50"
                >
                  Kontak &amp; Lokasi Toko
                </Link>
              </div>

              <div>
                <p className="mb-2 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Kategori Produk
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <Link
                      key={cat}
                      to={`/katalog?category=${encodeURIComponent(cat)}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-charcoal-800 hover:bg-slate-100"
                    >
                      {cat}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
