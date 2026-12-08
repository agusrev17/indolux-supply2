import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, DollarSign, Package, ShoppingBag } from 'lucide-react';
import SeoHead from '../../components/SeoHead.jsx';
import { api } from '../../services/api.js';
import { formatDateTime, formatIDR, PAYMENT_STATUS_META } from '../../utils/format.js';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getDashboard()
      .then((res) => setStats(res.stats))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-12 text-center text-sm text-slate-500">Memuat ringkasan dashboard...</div>;
  }

  const cards = [
    {
      label: 'Total Produk',
      value: stats?.totalProducts ?? 0,
      icon: Package,
      color: 'bg-navy-900 text-electric-400'
    },
    {
      label: 'Total Pesanan',
      value: stats?.totalOrders ?? 0,
      icon: ShoppingBag,
      color: 'bg-blue-600 text-white'
    },
    {
      label: 'Pesanan Pending',
      value: stats?.pendingOrders ?? 0,
      icon: Clock,
      color: 'bg-amber-500 text-navy-950'
    },
    {
      label: 'Pesanan Berhasil',
      value: stats?.paidOrders ?? 0,
      icon: CheckCircle2,
      color: 'bg-emerald-600 text-white'
    },
    {
      label: 'Total Pendapatan',
      value: formatIDR(stats?.totalRevenue ?? 0),
      icon: DollarSign,
      color: 'bg-charcoal-900 text-electric-400'
    }
  ];

  return (
    <>
      <SeoHead title="Admin Dashboard" />
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Dashboard Ringkasan</h1>
          <p className="mt-1 text-sm text-slate-500">
            Pantau performa penjualan, produk, dan transaksi DOKU IndoLux Supply.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {cards.map((c) => (
            <div key={c.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {c.label}
                </span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${c.color}`}>
                  <c.icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-navy-900 tabular-nums">{c.value}</p>
            </div>
          ))}
        </div>

        {/* Recent Activity */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-card">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-bold text-navy-900">Aktivitas Pesanan Terbaru</h2>
            <Link to="/admin/orders" className="text-xs font-bold text-navy-900 hover:underline">
              Lihat Semua Pesanan &rarr;
            </Link>
          </div>

          {!stats?.recentOrders?.length ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Belum ada transaksi pesanan masuk.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3">No. Pesanan</th>
                    <th className="px-6 py-3">Pelanggan</th>
                    <th className="px-6 py-3">Nominal</th>
                    <th className="px-6 py-3">Status Bayar</th>
                    <th className="px-6 py-3">Tanggal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentOrders.map((o) => {
                    const meta = PAYMENT_STATUS_META[o.paymentStatus] || PAYMENT_STATUS_META.PENDING;
                    return (
                      <tr key={o.id} className="hover:bg-slate-50">
                        <td className="px-6 py-3.5 font-mono text-xs font-bold text-navy-900">
                          {o.orderNumber}
                        </td>
                        <td className="px-6 py-3.5 font-semibold text-charcoal-900">
                          {o.customerName}
                        </td>
                        <td className="px-6 py-3.5 font-bold text-navy-900 tabular-nums">
                          {formatIDR(o.totalAmount)}
                        </td>
                        <td className="px-6 py-3.5">
                          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${meta.badge}`}>
                            {meta.label}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-xs text-slate-500">
                          {formatDateTime(o.createdAt)}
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
    </>
  );
}
