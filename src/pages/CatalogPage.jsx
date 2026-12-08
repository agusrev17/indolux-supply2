import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from '../components/ProductCard.jsx';
import SeoHead from '../components/SeoHead.jsx';
import { api } from '../services/api.js';
import { PRODUCT_CATEGORIES } from '../utils/format.js';

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || '1');

  const [localSearch, setLocalSearch] = useState(search);
  const [data, setData] = useState({ items: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getProducts({ category, search, sort, page, limit: 12 })
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) setData({ items: [], total: 0, totalPages: 1 });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, search, sort, page]);

  const updateParam = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (!v) next.delete(k);
      else next.set(k, String(v));
    });
    if (!('page' in updates)) {
      next.delete('page');
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam({ search: localSearch.trim() });
  };

  return (
    <>
      <SeoHead
        title={category ? `Katalog ${category}` : 'Katalog Produk Listrik'}
        description="Jelajahi katalog lengkap perlengkapan listrik IndoLux Supply: lampu LED, sakelar, stop kontak, kabel, MCB, dan perkakas."
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-electric-600">
              Katalog IndoLux Supply
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
              {category || 'Semua Perlengkapan Listrik'}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Menampilkan {data.total} produk tersedia untuk dikirim dari Ngawi.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-64 sm:flex-none">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Cari produk..."
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-navy-700 focus:outline-none"
              />
            </form>

            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
              <SlidersHorizontal className="h-4 w-4 text-slate-400" />
              <select
                value={sort}
                onChange={(e) => updateParam({ sort: e.target.value })}
                aria-label="Urutkan produk"
                className="bg-transparent text-sm font-semibold text-navy-900 focus:outline-none"
              >
                <option value="newest">Terbaru</option>
                <option value="featured">Unggulan</option>
                <option value="price_asc">Harga Terendah</option>
                <option value="price_desc">Harga Tertinggi</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => updateParam({ category: '' })}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              !category
                ? 'bg-navy-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-navy-900/30 hover:text-navy-900'
            }`}
          >
            Semua Kategori
          </button>
          {PRODUCT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => updateParam({ category: cat })}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                category === cat
                  ? 'bg-navy-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-navy-900/30 hover:text-navy-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-xl bg-slate-200/70" />
            ))}
          </div>
        ) : data.items.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <p className="text-lg font-bold text-navy-900">Produk tidak ditemukan</p>
            <p className="mt-1 text-sm text-slate-500">
              Coba ubah kata kunci pencarian atau pilih kategori lain.
            </p>
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="mt-4 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-bold text-white"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {data.items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {data.totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => updateParam({ page: page - 1 })}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-navy-900 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Sebelumnya</span>
            </button>
            <span className="px-3 text-sm font-semibold text-slate-600 tabular-nums">
              Halaman {page} dari {data.totalPages}
            </span>
            <button
              type="button"
              disabled={page >= data.totalPages}
              onClick={() => updateParam({ page: page + 1 })}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-navy-900 disabled:opacity-40"
            >
              <span>Berikutnya</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
