import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { useSettings } from '../context/SettingsContext.jsx';
import { buildWhatsAppUrl, PRODUCT_CATEGORIES } from '../utils/format.js';

export default function Footer() {
  const settings = useSettings();

  return (
    <footer className="border-t border-slate-200 bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl bg-white p-2.5 w-fit">
              <img
                src="/images/logo-indolux.jpg"
                alt="IndoLux Supply"
                className="h-8 w-auto object-contain"
              />
            </div>
            <p className="text-sm leading-relaxed text-slate-300">{settings.description}</p>
            <div className="inline-flex items-center gap-2 rounded-lg border border-navy-700 bg-navy-900 px-3 py-1.5 text-xs font-medium text-electric-400">
              <ShieldCheck className="h-4 w-4" />
              <span>Distributor Resmi &amp; Produk SNI</span>
            </div>
          </div>

          {/* Kategori Produk */}
          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Kategori Produk
            </h3>
            <ul className="space-y-2 text-sm">
              {PRODUCT_CATEGORIES.slice(0, 6).map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/katalog?category=${encodeURIComponent(cat)}`}
                    className="transition-colors hover:text-electric-400"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigasi & Pembayaran */}
          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Informasi &amp; Layanan
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/katalog" className="transition-colors hover:text-electric-400">
                  Katalog Lengkap
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="transition-colors hover:text-electric-400">
                  Checkout Pesanan
                </Link>
              </li>
              <li>
                <Link to="/checkout/status" className="transition-colors hover:text-electric-400">
                  Cek Status Pembayaran
                </Link>
              </li>
              <li>
                <Link to="/kontak" className="transition-colors hover:text-electric-400">
                  Lokasi Toko Ngawi
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="text-slate-400 transition-colors hover:text-white">
                  Portal Admin
                </Link>
              </li>
            </ul>

            <div className="mt-6">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Didukung Pembayaran Resmi DOKU
              </p>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                {['QRIS', 'Virtual Account', 'E-Wallet', 'Kartu Kredit/Debit'].map((m) => (
                  <span
                    key={m}
                    className="rounded border border-navy-700 bg-navy-900 px-2 py-1 text-slate-200"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Kontak */}
          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Hubungi Kami
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-electric-400" />
                <span>{settings.address}</span>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl(settings.whatsapp)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 transition-colors hover:text-electric-400"
                >
                  <Phone className="h-4 w-4 shrink-0 text-electric-400" />
                  <span>{settings.whatsapp} (WhatsApp)</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-center gap-2.5 transition-colors hover:text-electric-400"
                >
                  <Mail className="h-4 w-4 shrink-0 text-electric-400" />
                  <span>{settings.email}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-navy-800 pt-8 text-xs text-slate-400 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {settings.brandName} ({settings.businessName}). Seluruh
            hak cipta dilindungi.
          </p>
          <p>Ngawi, Jawa Timur &bull; Pembayaran Terverifikasi DOKU</p>
        </div>
      </div>
    </footer>
  );
}
