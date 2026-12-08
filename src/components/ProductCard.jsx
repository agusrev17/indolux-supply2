import { memo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatIDR } from '../utils/format.js';

const ProductCard = memo(function ProductCard({ product }) {
  const { addItem } = useCart();
  const outOfStock = product.stock <= 0;

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.18 }}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card transition-shadow hover:shadow-elevated"
    >
      <Link
        to={`/produk/${product.slug}`}
        className="relative aspect-square overflow-hidden bg-slate-100"
      >
        <img
          src={product.images?.[0] || '/images/logo-indolux.jpg'}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.isFeatured && (
            <span className="rounded-md bg-electric-400 px-2 py-0.5 text-[11px] font-bold text-navy-950 shadow-xs">
              Unggulan
            </span>
          )}
          {outOfStock && (
            <span className="rounded-md bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white">
              Stok Habis
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {product.category}
          </p>
          <Link to={`/produk/${product.slug}`}>
            <h3 className="mt-1 line-clamp-2 text-sm font-bold leading-snug text-navy-900 transition-colors group-hover:text-navy-700">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-base font-extrabold text-navy-900 tabular-nums">
              {formatIDR(product.price)}
            </span>
            <span
              className={`text-xs font-medium ${
                outOfStock ? 'text-rose-600' : 'text-emerald-700'
              }`}
            >
              {outOfStock ? 'Habis' : `Stok: ${product.stock}`}
            </span>
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addItem(product, 1)}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-navy-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            <span>{outOfStock ? 'Stok Kosong' : 'Tambah ke Keranjang'}</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
});

export default ProductCard;
