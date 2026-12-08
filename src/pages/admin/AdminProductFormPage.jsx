import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Plus, Save, Trash2, Upload } from 'lucide-react';
import SeoHead from '../../components/SeoHead.jsx';
import { api } from '../../services/api.js';
import { PRODUCT_CATEGORIES } from '../../utils/format.js';

export default function AdminProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    price: '',
    category: PRODUCT_CATEGORIES[0],
    stock: '0',
    description: '',
    isActive: true,
    isFeatured: false,
    images: []
  });
  const [specRows, setSpecRows] = useState([{ key: 'Merek', value: '' }]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    api
      .getAdminProduct(id)
      .then((res) => {
        const p = res.product;
        setForm({
          name: p.name,
          price: String(p.price),
          category: p.category,
          stock: String(p.stock),
          description: p.description || '',
          isActive: p.isActive,
          isFeatured: p.isFeatured,
          images: p.images || []
        });
        const entries = Object.entries(p.specs || {});
        setSpecRows(
          entries.length > 0 ? entries.map(([key, value]) => ({ key, value: String(value) })) : [{ key: '', value: '' }]
        );
      })
      .catch((err) => setError(err.message || 'Gagal memuat produk.'))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError('Ukuran gambar maksimal 4 MB.');
      return;
    }

    setUploading(true);
    setError('');
    try {
      const dataUri = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const res = await api.uploadImage(dataUri);
      setForm((prev) => ({ ...prev, images: [...prev.images, res.url] }));
    } catch (err) {
      setError(err.message || 'Gagal mengunggah gambar ke Cloudinary.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const url = imageUrlInput.trim();
    if (!url) return;
    setForm((prev) => ({ ...prev, images: [...prev.images, url] }));
    setImageUrlInput('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const specs = {};
    specRows.forEach((r) => {
      if (r.key.trim() && r.value.trim()) {
        specs[r.key.trim()] = r.value.trim();
      }
    });

    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      specs
    };

    try {
      if (isEdit) {
        await api.updateProduct(id, payload);
      } else {
        await api.createProduct(payload);
      }
      navigate('/admin/products');
    } catch (err) {
      setError(err.message || 'Gagal menyimpan produk.');
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-sm text-slate-500">Memuat data produk...</div>;
  }

  return (
    <>
      <SeoHead title={isEdit ? 'Edit Produk' : 'Tambah Produk Baru'} />
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-navy-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Daftar Produk</span>
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold text-navy-900">
            {isEdit ? 'Edit Produk' : 'Tambah Produk Baru'}
          </h1>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
            <h2 className="text-base font-bold text-navy-900">Informasi Utama</h2>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Nama Produk *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Contoh: Lampu LED Starlux 12W E27"
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Kategori *
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
                >
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Harga (IDR) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={form.price}
                  onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                  placeholder="15000"
                  className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Stok *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={form.stock}
                  onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Deskripsi Produk
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Jelaskan keunggulan, kegunaan, dan standar kualitas produk..."
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-6 pt-2">
              <label className="inline-flex items-center gap-2 text-sm font-semibold text-navy-900">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                  className="h-4 w-4 rounded border-slate-300 text-navy-900"
                />
                <span>Produk Aktif (Tampil di Toko)</span>
              </label>

              <label className="inline-flex items-center gap-2 text-sm font-semibold text-navy-900">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))}
                  className="h-4 w-4 rounded border-slate-300 text-navy-900"
                />
                <span>Jadikan Produk Unggulan</span>
              </label>
            </div>
          </div>

          {/* Foto Produk */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
            <h2 className="text-base font-bold text-navy-900">Foto Produk (Cloudinary / URL)</h2>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-800">
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4 text-electric-400" />}
                <span>{uploading ? 'Mengunggah...' : 'Upload Foto ke Cloudinary'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>

              <div className="flex flex-1 min-w-[220px] gap-2">
                <input
                  type="url"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="Atau tempel URL gambar..."
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-navy-800 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-navy-900 hover:bg-slate-50"
                >
                  Tambah URL
                </button>
              </div>
            </div>

            {form.images.length > 0 && (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                {form.images.map((url, idx) => (
                  <div key={idx} className="group relative aspect-square overflow-hidden rounded-lg border border-slate-200">
                    <img src={url} alt={`Foto ${idx + 1}`} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({ ...p, images: p.images.filter((_, i) => i !== idx) }))
                      }
                      className="absolute right-1.5 top-1.5 rounded bg-rose-600 p-1 text-white opacity-90 hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Spesifikasi */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-navy-900">Spesifikasi Teknis</h2>
              <button
                type="button"
                onClick={() => setSpecRows((r) => [...r, { key: '', value: '' }])}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-navy-900 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Baris</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {specRows.map((row, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={row.key}
                    onChange={(e) =>
                      setSpecRows((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, key: e.target.value } : item))
                      )
                    }
                    placeholder="Nama Spesifikasi (mis. Daya)"
                    className="w-2/5 rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-navy-800 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={row.value}
                    onChange={(e) =>
                      setSpecRows((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, value: e.target.value } : item))
                      )
                    }
                    placeholder="Nilai (mis. 12 Watt)"
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-navy-800 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setSpecRows((prev) => prev.filter((_, i) => i !== idx))}
                    className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Link
              to="/admin/products"
              className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-navy-800 disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4 text-electric-400" />}
              <span>{saving ? 'Menyimpan...' : 'Simpan Produk'}</span>
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
