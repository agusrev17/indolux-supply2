import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatIDR } from '../utils/format.js';

export default function CartDrawer() {
  const { items, summary, isDrawerOpen, setIsDrawerOpen, updateQuantity, removeItem } = useCart();

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsDrawerOpen(false)}
            className="fixed inset-0 z-50 bg-navy-950/50 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.25, ease: 'easeOut' }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-navy-900" />
                <h2 className="text-base font-bold text-navy-900">
                  Keranjang Belanja ({summary.totalItems})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                aria-label="Tutup keranjang"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-navy-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-4 rounded-2xl bg-slate-100 p-4 text-slate-400">
                    <ShoppingBag className="h-10 w-10" />
                  </div>
                  <p className="text-base font-semibold text-navy-900">Keranjang masih kosong</p>
                  <p className="mt-1 max-w-xs text-sm text-slate-500">
                    Jelajahi katalog perlengkapan listrik kami dan pilih produk yang Anda butuhkan.
                  </p>
                  <Link
                    to="/katalog"
                    onClick={() => setIsDrawerOpen(false)}
                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
                  >
                    Lihat Katalog
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {items.map((item) => (
                    <li key={item.productId} className="flex gap-4 py-4">
                      <img
                        src={item.image || '/images/logo-indolux.jpg'}
                        alt={item.name}
                        className="h-20 w-20 shrink-0 rounded-lg border border-slate-200 bg-slate-50 object-cover"
                      />
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <Link
                            to={`/produk/${item.slug}`}
                            onClick={() => setIsDrawerOpen(false)}
                            className="line-clamp-2 text-sm font-semibold text-navy-900 hover:underline"
                          >
                            {item.name}
                          </Link>
                          <p className="mt-1 text-sm font-bold text-navy-900 tabular-nums">
                            {formatIDR(item.price)}
                          </p>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                              className="p-1.5 text-slate-600 hover:text-navy-900"
                              aria-label="Kurangi jumlah"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-[28px] text-center text-xs font-bold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                              className="p-1.5 text-slate-600 hover:text-navy-900"
                              aria-label="Tambah jumlah"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.productId)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-slate-200 bg-slate-50 px-5 py-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span className="font-semibold text-navy-900 tabular-nums">
                      {formatIDR(summary.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-navy-900">
                    <span>Total Estimasi</span>
                    <span className="tabular-nums">{formatIDR(summary.total)}</span>
                  </div>
                </div>

                <Link
                  to="/checkout"
                  onClick={() => setIsDrawerOpen(false)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-navy-800 active:scale-[0.99]"
                >
                  <span>Lanjut ke Checkout</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
