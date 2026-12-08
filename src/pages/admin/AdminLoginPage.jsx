import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Loader2 } from 'lucide-react';
import SeoHead from '../../components/SeoHead.jsx';
import { api } from '../../services/api.js';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.adminLogin({ email, password });
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Login gagal. Periksa kembali email dan password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SeoHead title="Login Admin" />
      <div className="flex min-h-screen items-center justify-center bg-navy-950 px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-navy-800 bg-white p-8 shadow-2xl">
          <div className="flex flex-col items-center text-center">
            <img
              src="/images/logo-indolux.jpg"
              alt="IndoLux Supply"
              className="h-11 w-auto object-contain"
            />
            <h1 className="mt-4 text-xl font-extrabold text-navy-900">Portal Admin IndoLux Supply</h1>
            <p className="mt-1 text-xs text-slate-500">
              Masuk untuk mengelola katalog produk, pesanan, dan pengaturan toko.
            </p>
          </div>

          {error && (
            <div className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Email Admin
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@indoluxsupply.id"
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-navy-800 disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4 text-electric-400" />}
              <span>{loading ? 'Memverifikasi...' : 'Masuk ke Dashboard'}</span>
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-4 text-center">
            <Link to="/" className="text-xs font-semibold text-slate-500 hover:text-navy-900">
              &larr; Kembali ke Beranda Toko
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
