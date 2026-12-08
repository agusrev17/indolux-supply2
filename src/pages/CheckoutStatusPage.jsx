import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Phone,
  RefreshCw,
  Search,
  XCircle
} from 'lucide-react';
import SeoHead from '../components/SeoHead.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { api } from '../services/api.js';
import {
  buildWhatsAppUrl,
  formatDateTime,
  formatIDR,
  PAYMENT_STATUS_META,
  SHIPPING_STATUS_META
} from '../utils/format.js';

export default function CheckoutStatusPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const settings = useSettings();
  const orderParam = searchParams.get('order') || '';

  const [lookupInput, setLookupInput] = useState(orderParam);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(Boolean(orderParam));
  const [error, setError] = useState('');

  const fetchOrder = async (orderNumber) => {
    if (!orderNumber) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.getOrderStatus(orderNumber);
      setOrder(res.order);
    } catch (err) {
      setOrder(null);
      setError(err.message || 'Pesanan tidak ditemukan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orderParam) {
      setLookupInput(orderParam);
      fetchOrder(orderParam);
    }
  }, [orderParam]);

  const handleLookup = (e) => {
    e.preventDefault();
    const trimmed = lookupInput.trim();
    if (!trimmed) return;
    setSearchParams({ order: trimmed });
  };

  const paymentMeta = PAYMENT_STATUS_META[order?.paymentStatus] || PAYMENT_STATUS_META.PENDING;
  const shippingMeta =
    SHIPPING_STATUS_META[order?.shippingStatus] || SHIPPING_STATUS_META.MENUNGGU_PEMBAYARAN;

  return (
    <>
      <SeoHead title="Status Pembayaran & Pesanan" />

      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">
            Status Pembayaran &amp; Pesanan
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Status pembayaran diverifikasi langsung oleh server IndoLux Supply melalui callback resmi DOKU.
          </p>

          <form onSubmit={handleLookup} className="mt-6 flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="Masukkan Nomor Pesanan (contoh: INV-INDOLUX-...)"
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm focus:border-navy-800 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-navy-800"
            >
              Cek Status
            </button>
          </form>

          {loading && (
            <div className="mt-8 flex items-center justify-center gap-2 py-10 text-sm font-medium text-slate-500">
              <RefreshCw className="h-4 w-4 animate-spin" />
              <span>Memeriksa status transaksi di server...</span>
            </div>
          )}

          {error && !loading && (
            <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          {order && !loading && (
            <div className="mt-8 space-y-6 border-t border-slate-200 pt-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  {order.paymentStatus === 'PAID' ? (
                    <CheckCircle2 className="h-9 w-9 text-emerald-600" />
                  ) : order.paymentStatus === 'PENDING' ? (
                    <Clock className="h-9 w-9 text-amber-500" />
                  ) : (
                    <XCircle className="h-9 w-9 text-rose-600" />
                  )}
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Nomor Pesanan
                    </p>
                    <p className="font-mono text-base font-bold text-navy-900">
                      {order.orderNumber}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className={`rounded-full border px-3 py-1 text-xs font-bold ${paymentMeta.badge}`}>
                    Pembayaran: {paymentMeta.label}
                  </span>
                  <span className={`rounded-full border px-3 py-1 text-xs font-bold ${shippingMeta.badge}`}>
                    Pengiriman: {shippingMeta.label}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-3">
                <div>
                  <p className="text-xs text-slate-500">Pemesan</p>
                  <p className="font-bold text-navy-900">{order.customerName}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Tujuan</p>
                  <p className="font-semibold text-navy-900">{order.city}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Waktu Pesanan</p>
                  <p className="font-semibold text-navy-900">{formatDateTime(order.createdAt)}</p>
                </div>
              </div>

              <div>
                <h2 className="text-sm font-bold text-navy-900">Rincian Produk</h2>
                <ul className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {order.items.map((item, idx) => (
                    <li key={idx} className="flex items-center justify-between px-4 py-3 text-sm">
                      <div>
                        <p className="font-semibold text-navy-900">{item.name}</p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {item.quantity} &times; {formatIDR(item.price)}
                        </p>
                      </div>
                      <span className="font-bold text-navy-900 tabular-nums">
                        {formatIDR(item.lineTotal)}
                      </span>
                    </li>
                  ))}
                  <li className="flex items-center justify-between bg-slate-50 px-4 py-3 text-sm font-extrabold text-navy-900">
                    <span>Total Transaksi</span>
                    <span className="tabular-nums">{formatIDR(order.totalAmount)}</span>
                  </li>
                </ul>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {order.paymentStatus === 'PENDING' && order.paymentUrl && (
                  <a
                    href={order.paymentUrl}
                    className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-navy-800"
                  >
                    <span>Lanjutkan Pembayaran DOKU</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => fetchOrder(order.orderNumber)}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 hover:bg-slate-50"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Perbarui Status</span>
                </button>

                <a
                  href={buildWhatsAppUrl(
                    settings.whatsapp,
                    `Halo IndoLux Supply, saya ingin konfirmasi pesanan ${order.orderNumber}.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-700 hover:bg-emerald-100"
                >
                  <Phone className="h-4 w-4" />
                  <span>Hubungi CS WhatsApp</span>
                </a>
              </div>
            </div>
          )}

          <div className="mt-8 border-t border-slate-100 pt-4 text-center">
            <Link to="/katalog" className="text-sm font-bold text-navy-900 hover:underline">
              &larr; Kembali ke Katalog Produk
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
