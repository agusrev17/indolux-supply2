import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  Cable,
  Cpu,
  Lightbulb,
  MapPin,
  Phone,
  PlugZap,
  ShieldCheck,
  Sparkles,
  ToggleRight,
  Truck,
  Wrench,
  Zap
} from 'lucide-react';
import ProductCard from '../components/ProductCard.jsx';
import SeoHead from '../components/SeoHead.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { api } from '../services/api.js';
import { buildWhatsAppUrl, PRODUCT_CATEGORIES } from '../utils/format.js';

const CATEGORY_ICONS = {
  'Lampu LED': Lightbulb,
  'Lampu dekorasi': Sparkles,
  'Sakelar listrik': ToggleRight,
  'Stop kontak': PlugZap,
  'Kabel listrik': Cable,
  'Obeng dan perkakas': Wrench,
  MCB: Zap,
  'Peralatan instalasi listrik': Building2,
  'Aksesoris elektronik': Cpu
};

export default function HomePage() {
  const settings = useSettings();
  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.getProducts({ featured: 'true', limit: 4 }),
      api.getProducts({ sort: 'newest', limit: 8 })
    ])
      .then(([featRes, newRes]) => {
        if (!active) return;
        setFeatured(featRes.items || []);
        setNewArrivals(newRes.items || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const businessSchema = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: settings.brandName,
    alternateName: settings.businessName,
    telephone: settings.whatsapp,
    email: settings.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Jl. Basuki Rahmat No.128, Besaran, Karangasri',
      addressLocality: 'Ngawi',
      addressRegion: 'Jawa Timur',
      postalCode: '63218',
      addressCountry: 'ID'
    }
  };

  return (
    <>
      <SeoHead
        title="Distributor Perlengkapan Listrik Profesional"
        description="IndoLux Supply (Indolux Elektrik Ngawi) — Toko perlengkapan listrik original, lengkap, dan siap kirim untuk rumah tangga, kontraktor, dan grosir."
        structuredData={businessSchema}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-navy-700 bg-navy-800/80 px-3.5 py-1 text-xs font-semibold text-electric-400">
              <Zap className="h-3.5 w-3.5" />
              <span>{settings.businessName} &bull; Ngawi, Jawa Timur</span>
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl lg:leading-[1.15]">
              Distributor Perlengkapan Listrik Profesional &amp; Original
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Menyediakan lampu LED, sakelar, stop kontak, MCB, kabel, dan peralatan instalasi
              berstandar SNI untuk kebutuhan rumah tangga, teknisi, hingga proyek konstruksi.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/katalog"
                className="inline-flex items-center gap-2 rounded-lg bg-electric-500 px-6 py-3 text-sm font-bold text-navy-950 transition hover:bg-electric-400 active:scale-[0.98]"
              >
                <span>Belanja Katalog</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={buildWhatsAppUrl(
                  settings.whatsapp,
                  'Halo IndoLux Supply, saya ingin konsultasi pengadaan/grosir perlengkapan listrik.'
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-navy-600 bg-navy-800 px-6 py-3 text-sm font-semibold text-white transition hover:border-slate-400 hover:bg-navy-700"
              >
                <Phone className="h-4 w-4 text-electric-400" />
                <span>Hubungi WhatsApp</span>
              </a>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-navy-800 pt-6 text-xs sm:text-sm">
              <div>
                <p className="font-bold text-white">100% Original</p>
                <p className="mt-0.5 text-slate-400">Produk berstandar SNI</p>
              </div>
              <div>
                <p className="font-bold text-white">Toko Fisik Ngawi</p>
                <p className="mt-0.5 text-slate-400">Siap kirim &amp; grosir</p>
              </div>
              <div>
                <p className="font-bold text-white">DOKU Gateway</p>
                <p className="mt-0.5 text-slate-400">QRIS, VA &amp; E-Wallet</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="lg:col-span-5"
          >
            <div className="rounded-2xl border border-navy-700 bg-navy-800/60 p-6 backdrop-blur-xs">
              <div className="flex items-center justify-between border-b border-navy-700 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-electric-400">
                    Katalog Unggulan
                  </p>
                  <p className="mt-0.5 text-lg font-bold text-white">Siap Kirim Hari Ini</p>
                </div>
                <img
                  src="/images/logo-indolux.jpg"
                  alt="IndoLux Supply"
                  className="h-9 rounded bg-white px-2 py-1 object-contain"
                />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {[
                  { img: '/images/products/prod-03.png', title: 'Lampu LED Starlux', price: 'Mulai Rp7.500' },
                  { img: '/images/products/prod-11.png', title: 'Multitester Digital', price: 'Rp56.050' },
                  { img: '/images/products/prod-06.png', title: 'Panel LED Inbow', price: 'Rp38.950' },
                  { img: '/images/products/prod-15.png', title: 'Saklar Outbow SNI', price: 'Rp8.500' }
                ].map((item) => (
                  <Link
                    key={item.title}
                    to="/katalog"
                    className="group rounded-xl border border-navy-700 bg-navy-900/80 p-2.5 transition hover:border-electric-400/50"
                  >
                    <img
                      src={item.img}
                      alt={item.title}
                      className="aspect-square w-full rounded-lg object-cover"
                    />
                    <p className="mt-2 truncate text-xs font-semibold text-white">{item.title}</p>
                    <p className="text-[11px] font-bold text-electric-400">{item.price}</p>
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Kategori Unggulan */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-electric-600">
              Kategori Lengkap
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-navy-900">
              Kebutuhan Instalasi &amp; Pencahayaan
            </h2>
          </div>
          <Link
            to="/katalog"
            className="hidden items-center gap-1.5 text-sm font-bold text-navy-900 hover:text-navy-700 sm:inline-flex"
          >
            <span>Semua Kategori</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {PRODUCT_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat] || Zap;
            return (
              <Link
                key={cat}
                to={`/katalog?category=${encodeURIComponent(cat)}`}
                className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-card transition hover:border-navy-900/30 hover:shadow-elevated"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900/5 text-navy-900 transition-colors group-hover:bg-navy-900 group-hover:text-electric-400">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-sm font-bold text-navy-900 leading-tight">{cat}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Products */}
      <section className="border-y border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-electric-600">
                Pilihan Terbaik
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-navy-900">
                Produk Unggulan
              </h2>
            </div>
            <Link
              to="/katalog?sort=featured"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-navy-900 hover:text-navy-700"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-80 animate-pulse rounded-xl bg-slate-100" />
              ))}
            </div>
          ) : (
            <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-electric-600">
              Stok Terbaru
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-navy-900">
              Produk Baru Masuk
            </h2>
          </div>
          <Link
            to="/katalog"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-navy-900 hover:text-navy-700"
          >
            <span>Buka Katalog</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-xl bg-slate-200/70" />
            ))}
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Keunggulan Toko */}
      <section className="border-t border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-electric-600">
              Standar Layanan
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-navy-900">
              Mengapa Belanja di IndoLux Supply?
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: 'Original & Berstandar SNI',
                desc: 'Seluruh komponen listrik diseleksi ketat untuk keamanan instalasi jangka panjang.'
              },
              {
                icon: Building2,
                title: 'Toko Fisik Resmi di Ngawi',
                desc: 'Berlokasi di Jl. Basuki Rahmat No.128, Ngawi. Bisa ambil di toko atau kirim ekspedisi.'
              },
              {
                icon: Truck,
                title: 'Siap Ecer & Grosir Proyek',
                desc: 'Melayani pembelian satuan untuk rumah tangga hingga pengadaan kontraktor.'
              },
              {
                icon: Zap,
                title: 'Checkout Cepat Tanpa Login',
                desc: 'Langsung bayar aman melalui DOKU (QRIS, Virtual Account, E-Wallet, Kartu).'
              }
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-slate-200 bg-slate-50 p-6"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-navy-900 text-electric-400">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-navy-900">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Banner */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 rounded-2xl bg-navy-900 p-8 text-white md:flex-row md:items-center md:p-10">
          <div className="max-w-xl">
            <h2 className="text-2xl font-extrabold tracking-tight">
              Butuh Penawaran Grosir atau Konsultasi Teknis?
            </h2>
            <p className="mt-2 flex items-start gap-2 text-sm text-slate-300">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-electric-400" />
              <span>{settings.address}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={buildWhatsAppUrl(
                settings.whatsapp,
                'Halo IndoLux Supply Ngawi, saya ingin menanyakan stok dan harga grosir.'
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-electric-500 px-5 py-3 text-sm font-bold text-navy-950 transition hover:bg-electric-400"
            >
              <Phone className="h-4 w-4" />
              <span>Chat WhatsApp</span>
            </a>
            <Link
              to="/kontak"
              className="inline-flex items-center gap-2 rounded-lg border border-navy-600 bg-navy-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-navy-700"
            >
              <span>Info Toko</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
