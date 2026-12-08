import { useEffect, useState } from 'react';
import { Eye, Phone, Search, X } from 'lucide-react';
import SeoHead from '../../components/SeoHead.jsx';
import { api } from '../../services/api.js';
import {
  buildWhatsAppUrl,
  formatDateTime,
  formatIDR,
  PAYMENT_STATUS_META,
  SHIPPING_STATUS_META
} from '../../utils/format.js';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updating, setUpdating] = useState(false);

  const loadOrders = async (status = statusFilter, q = search) => {
    setLoading(true);
    try {
      const res = await api.getAdminOrders({ status, search: q, limit: 50 });
      setOrders(res.items || []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders('', '');
  }, []);

  const handleShippingChange = async (orderNumber, shippingStatus) => {
    setUpdating(true);
    try {
      const res = await api.updateOrder({ orderNumber, shippingStatus });
      setOrders((prev) => prev.map((o) => (o.orderNumber === orderNumber ? res.order : o)));
      if (selectedOrder?.orderNumber === orderNumber) {
        setSelectedOrder(res.order);
      }
    } catch (err) {
      alert(err.message || 'Gagal memperbarui status pengiriman.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <>
      <SeoHead title="Manajemen Pesanan" />
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Manajemen Pesanan</h1>
          <p className="mt-1 text-sm text-slate-500">
            Pantau transaksi DOKU, perbarui status pengiriman, dan hubungi pembeli melalui WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadOrders(statusFilter, search);
            }}
            className="flex flex-1 min-w-[240px] max-w-md gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari no. invoice, nama, atau WhatsApp..."
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-navy-800 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-50"
            >
              Cari
            </button>
          </form>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              loadOrders(e.target.value, search);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-navy-900 focus:outline-none"
          >
            <option value="">Semua Status Bayar</option>
            <option value="PENDING">Menunggu Pembayaran</option>
            <option value="PAID">Lunas (PAID)</option>
            <option value="FAILED">Gagal</option>
            <option value="EXPIRED">Kedaluwarsa</option>
          </select>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">Memuat daftar pesanan...</div>
          ) : orders.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">Belum ada pesanan yang cocok.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">No. Transaksi</th>
                    <th className="px-5 py-3">Pembeli</th>
                    <th className="px-5 py-3">Nominal</th>
                    <th className="px-5 py-3">Pembayaran</th>
                    <th className="px-5 py-3">Pengiriman</th>
                    <th className="px-5 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((o) => {
                    const pMeta = PAYMENT_STATUS_META[o.paymentStatus] || PAYMENT_STATUS_META.PENDING;
                    const sMeta =
                      SHIPPING_STATUS_META[o.shippingStatus] ||
                      SHIPPING_STATUS_META.MENUNGGU_PEMBAYARAN;
                    return (
                      <tr key={o.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3.5">
                          <p className="font-mono text-xs font-bold text-navy-900">{o.orderNumber}</p>
                          <p className="text-[11px] text-slate-400">{formatDateTime(o.createdAt)}</p>
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-bold text-navy-900">{o.customerName}</p>
                          <p className="text-xs text-slate-500">{o.city}</p>
                        </td>
                        <td className="px-5 py-3.5 font-bold text-navy-900 tabular-nums">
                          {formatIDR(o.totalAmount)}
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${pMeta.badge}`}>
                            {pMeta.label}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${sMeta.badge}`}>
                            {sMeta.label}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedOrder(o)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-navy-900 hover:bg-slate-100"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>Detail</span>
                            </button>
                            <a
                              href={buildWhatsAppUrl(
                                o.customerWhatsapp,
                                `Halo ${o.customerName}, kami dari IndoLux Supply mengenai pesanan ${o.orderNumber}.`
                              )}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                            >
                              <Phone className="h-3.5 w-3.5" />
                              <span>WA</span>
                            </a>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Detail Pesanan
                </p>
                <h2 className="font-mono text-lg font-extrabold text-navy-900">
                  {selectedOrder.orderNumber}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-4 space-y-1.5">
                <p className="text-xs font-bold uppercase text-slate-400">Data Pembeli</p>
                <p className="font-bold text-navy-900">{selectedOrder.customerName}</p>
                <p className="text-slate-600">WA: {selectedOrder.customerWhatsapp}</p>
                {selectedOrder.customerEmail && (
                  <p className="text-slate-600">Email: {selectedOrder.customerEmail}</p>
                )}
                <p className="text-slate-600">
                  {selectedOrder.address}, {selectedOrder.city}
                </p>
                {selectedOrder.notes && (
                  <p className="text-xs italic text-slate-500">Catatan: {selectedOrder.notes}</p>
                )}
              </div>

              <div className="rounded-xl bg-slate-50 p-4 space-y-3">
                <p className="text-xs font-bold uppercase text-slate-400">Status &amp; Transaksi</p>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Status Pengiriman
                  </label>
                  <select
                    disabled={updating}
                    value={selectedOrder.shippingStatus}
                    onChange={(e) =>
                      handleShippingChange(selectedOrder.orderNumber, e.target.value)
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-navy-900"
                  >
                    <option value="MENUNGGU_PEMBAYARAN">Menunggu Pembayaran</option>
                    <option value="DIPROSES">Sedang Diproses</option>
                    <option value="DIKIRIM">Dalam Pengiriman</option>
                    <option value="SELESAI">Selesai</option>
                    <option value="DIBATALKAN">Dibatalkan</option>
                  </select>
                </div>
                {selectedOrder.dokuTransactionId && (
                  <p className="text-xs text-slate-500">
                    DOKU ID: <span className="font-mono">{selectedOrder.dokuTransactionId}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5">
              <h3 className="text-sm font-bold text-navy-900">Produk yang Dibeli</h3>
              <ul className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">
                {selectedOrder.items.map((item, idx) => (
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
                  <span className="tabular-nums">{formatIDR(selectedOrder.totalAmount)}</span>
                </li>
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <a
                href={buildWhatsAppUrl(
                  selectedOrder.customerWhatsapp,
                  `Halo ${selectedOrder.customerName}, terima kasih telah berbelanja di IndoLux Supply. Pesanan Anda (${selectedOrder.orderNumber}) saat ini berstatus: ${selectedOrder.shippingStatus}.`
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
              >
                <Phone className="h-4 w-4" />
                <span>Hubungi Pembeli via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
