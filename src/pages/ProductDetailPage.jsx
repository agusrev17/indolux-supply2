import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Minus, Plus, ShieldCheck, ShoppingCart, Zap } from 'lucide-react';
import SeoHead from '../components/SeoHead.jsx';
import { useCart } from '../context/CartContext.jsx';
import { api } from '../services/api.js';
import { formatIDR } from '../utils/format.js';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .getProduct(slug)
      .then((res) => {
        if (active) {
          setProduct(res.product);
          setSelectedImage(0);
          setQuantity(1);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Produk tidak ditemukan.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-2xl bg-slate-200" />
          <div className="space-y-4">
            <div className="h-8 w-3/4 animate-pulse rounded bg-slate-200" />
            <div className="h-10 w-1/3 animate-pulse rounded bg-slate-200" />
            <div className="h-32 animate-pulse rounded bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-navy-900">Produk Tidak Ditemukan</h1>
        <p className="mt-2 text-sm text-slate-600">{error}</p>
        <Link
          to="/katalog"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Katalog</span>
        </Link>
      </div>
    );
  }

  const images = product.images?.length ? product.images : ['/images/logo-indolux.jpg'];
  const outOfStock = product.stock <= 0;
  const specEntries = Object.entries(product.specs || {});

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: images,
    description: product.description,
    category: product.category,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'IDR',
      price: product.price,
      availability: outOfStock
        ? 'https://schema.org/OutOfStock'
        : 'https://schema.org/InStock'
    }
  };

  const handleBuyNow = () => {
    addItem(product, quantity);
    navigate('/checkout');
  };

  return (
    <>
      <SeoHead
        title={product.name}
        description={product.description?.slice(0, 155)}
        structuredData={productSchema}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <nav className="mb-6 flex items-center gap-2 text-xs font-medium text-slate-500">
          <Link to="/" className="hover:text-navy-900">
            Beranda
          </Link>
          <span>/</span>
          <Link to="/katalog" className="hover:text-navy-900">
            Katalog
          </Link>
          <span>/</span>
          <Link
            to={`/katalog?category=${encodeURIComponent(product.category)}`}
            className="hover:text-navy-900"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="truncate font-semibold text-navy-900">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Gallery */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <img
                src={images[selectedImage]}
                alt={product.name}
                className="aspect-square w-full object-cover"
              />
            </div>

            {images.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      selectedImage === idx ? 'border-navy-900' : 'border-slate-200 opacity-75'
                    }`}
                  >
                    <img src={img} alt={`${product.name} ${idx + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-navy-900/5 px-3 py-1 text-xs font-bold text-navy-900">
              <span>{product.category}</span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-4 flex items-center gap-4">
              <span className="text-3xl font-extrabold text-navy-900 tabular-nums">
                {formatIDR(product.price)}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                  outOfStock
                    ? 'bg-rose-50 text-rose-700'
                    : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{outOfStock ? 'Stok Habis' : `Stok Tersedia (${product.stock} unit)`}</span>
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-slate-600 sm:text-base">
              {product.description || 'Perlengkapan listrik original berkualitas standar SNI dari IndoLux Supply.'}
            </p>

            {/* Purchase Controls */}
            <div className="mt-7 rounded-xl border border-slate-200 bg-white p-5 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Jumlah Pembelian
                  </span>
                  <div className="mt-2 inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
                    <button
                      type="button"
                      disabled={quantity <= 1}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="p-2.5 text-slate-600 hover:text-navy-900 disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-[44px] text-center text-sm font-bold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      disabled={outOfStock || quantity >= product.stock}
                      onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                      className="p-2.5 text-slate-600 hover:text-navy-900 disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <span className="block text-xs font-semibold text-slate-500">Subtotal</span>
                  <span className="text-xl font-extrabold text-navy-900 tabular-nums">
                    {formatIDR(product.price * quantity)}
                  </span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => addItem(product, quantity)}
                  className="flex items-center justify-center gap-2 rounded-lg border border-navy-900 bg-white px-5 py-3 text-sm font-bold text-navy-900 transition hover:bg-navy-900/5 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ShoppingCart className="h-4 w-4" />
                  <span>Tambah ke Keranjang</span>
                </button>
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={handleBuyNow}
                  className="flex items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Zap className="h-4 w-4 text-electric-400" />
                  <span>Beli Sekarang</span>
                </button>
              </div>
            </div>

            {/* Specifications */}
            {specEntries.length > 0 && (
              <div className="mt-8">
                <h2 className="text-base font-bold text-navy-900">Spesifikasi Teknis</h2>
                <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <table className="w-full text-left text-sm">
                    <tbody className="divide-y divide-slate-100">
                      {specEntries.map(([key, val]) => (
                        <tr key={key}>
                          <th className="w-2/5 bg-slate-50 px-4 py-3 font-semibold text-slate-600">
                            {key}
                          </th>
                          <td className="px-4 py-3 font-medium text-navy-900">{String(val)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
              <ShieldCheck className="h-4 w-4 shrink-0 text-navy-900" />
              <span>
                Jaminan produk original dari Indolux Elektrik Ngawi. Pembayaran aman melalui DOKU.
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
