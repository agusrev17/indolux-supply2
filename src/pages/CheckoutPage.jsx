import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CreditCard, Lock, ShieldCheck, Loader2 } from 'lucide-react';
import SeoHead from '../components/SeoHead.jsx';
import { useCart } from '../context/CartContext.jsx';
import { api } from '../services/api.js';
import { formatIDR } from '../utils/format.js';

export default function CheckoutPage() {
  const { items, summary, clearCart } = useCart();
  const [form, setForm] = useState({
    customerName: '',
    customerWhatsapp: '',
    customerEmail: '',
    address: '',
    city: '',
    notes: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    setError('');
    try {
      const res = await api.createPayment({
        ...form,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity }))
      });

      clearCart();
      window.location.href = res.paymentUrl;
    } catch (err) {
      setError(err.message || 'Gagal membuat sesi pembayaran DOKU.');
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <>
        <SeoHead title="Checkout" />
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <h1 className="text-2xl font-extrabold text-navy-900">Keranjang Belanja Kosong</h1>
          <p className="mt-2 text-sm text-slate-600">
            Tambahkan produk perlengkapan listrik terlebih dahulu sebelum melakukan checkout.
          </p>
          <Link
            to="/katalog"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-bold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Katalog</span>
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <SeoHead
        title="Checkout Pesanan"
        description="Selesaikan pesanan Anda di IndoLux Supply dengan pembayaran resmi DOKU (QRIS, Virtual Account, E-Wallet, Kartu)."
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link
            to="/katalog"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-navy-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali Belanja</span>
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
            Checkout Pesanan
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Belanja cepat tanpa perlu daftar akun. Isi data pengiriman dan lanjutkan ke pembayaran DOKU.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Customer Details Form */}
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <h2 className="text-base font-bold text-navy-900">Informasi Penerima &amp; Pengiriman</h2>

              {error && (
                <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                  {error}
                </div>
              )}

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    name="customerName"
                    required
                    value={form.customerName}
                    onChange={handleChange}
                    placeholder="Contoh: Budi Santoso"
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-900/10"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Nomor WhatsApp *
                  </label>
                  <input
                    type="tel"
                    name="customerWhatsapp"
                    required
                    value={form.customerWhatsapp}
                    onChange={handleChange}
                    placeholder="0812xxxxxxxx"
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-900/10"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Email (Opsional)
                  </label>
                  <input
                    type="email"
                    name="customerEmail"
                    value={form.customerEmail}
                    onChange={handleChange}
                    placeholder="nama@email.com"
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-900/10"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Kota / Kabupaten *
                  </label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Contoh: Kab. Ngawi, Jawa Timur"
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-900/10"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Alamat Lengkap *
                  </label>
                  <textarea
                    name="address"
                    required
                    rows={3}
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Nama jalan, nomor rumah, RT/RW, kecamatan, kode pos"
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-900/10"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Catatan Pesanan (Opsional)
                  </label>
                  <input
                    type="text"
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    placeholder="Contoh: Pilih warna cahaya putih / ambil di toko"
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-900/10"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-electric-400">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-navy-900">
                    Metode Pembayaran Resmi DOKU
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Setelah menekan tombol bayar, Anda akan diarahkan ke halaman aman DOKU Checkout
                    untuk memilih metode pembayaran yang tersedia:
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                    {['QRIS', 'Virtual Account (BCA, Mandiri, BNI, BRI)', 'E-Wallet (OVO, DANA, ShopeePay)', 'Kartu Kredit / Debit'].map(
                      (m) => (
                        <span
                          key={m}
                          className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-navy-900"
                        >
                          {m}
                        </span>
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <h2 className="text-base font-bold text-navy-900">Ringkasan Pesanan</h2>

              <ul className="mt-4 divide-y divide-slate-100">
                {items.map((item) => (
                  <li key={item.productId} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.image || '/images/logo-indolux.jpg'}
                        alt={item.name}
                        className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-navy-900">{item.name}</p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {item.quantity} &times; {formatIDR(item.price)}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-navy-900 tabular-nums">
                      {formatIDR(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal Produk</span>
                  <span className="font-semibold text-navy-900 tabular-nums">
                    {formatIDR(summary.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-navy-900">
                  <span>Total Pembayaran</span>
                  <span className="tabular-nums">{formatIDR(summary.total)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-navy-800 disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Menyiapkan Pembayaran DOKU...</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4 text-electric-400" />
                    <span>Bayar Sekarang via DOKU</span>
                  </>
                )}
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>Transaksi terenkripsi &amp; diverifikasi otomatis</span>
              </p>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
