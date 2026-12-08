import { useState } from 'react';
import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import SeoHead from '../components/SeoHead.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { buildWhatsAppUrl } from '../utils/format.js';

export default function ContactPage() {
  const settings = useSettings();
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const text = `Halo ${settings.brandName},\nSaya ${name || 'Pelanggan'}.\n\n${message}`;
    window.open(buildWhatsAppUrl(settings.whatsapp, text), '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <SeoHead
        title="Kontak & Lokasi Toko"
        description={`Hubungi ${settings.businessName} di ${settings.address} atau WhatsApp ${settings.whatsapp}.`}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-electric-600">
            Lokasi &amp; Layanan Pelanggan
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-navy-900">
            Hubungi {settings.brandName}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Kunjungi toko fisik kami di Ngawi atau hubungi tim kami untuk kebutuhan eceran, grosir,
            dan pengadaan proyek instalasi listrik.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-5">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-electric-400">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-navy-900">Alamat Toko ({settings.businessName})</h2>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{settings.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-electric-400">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-navy-900">WhatsApp Resmi</h2>
                  <a
                    href={buildWhatsAppUrl(settings.whatsapp)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-block text-sm font-semibold text-navy-700 hover:underline"
                  >
                    {settings.whatsapp}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-electric-400">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-navy-900">Email</h2>
                  <a
                    href={`mailto:${settings.email}`}
                    className="mt-1 inline-block text-sm font-semibold text-navy-700 hover:underline"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-electric-400">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-navy-900">Jam Operasional</h2>
                  <p className="mt-1 text-sm text-slate-600">{settings.operationalHours}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8"
            >
              <h2 className="text-lg font-bold text-navy-900">Kirim Pesan Langsung ke WhatsApp</h2>
              <p className="mt-1 text-sm text-slate-500">
                Tanyakan ketersediaan stok, permintaan faktur, atau harga grosir proyek.
              </p>

              <div className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Nama Anda
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama lengkap atau nama proyek/usaha"
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Pesan / Daftar Kebutuhan
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tuliskan nama barang, jumlah, atau pertanyaan Anda..."
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-800 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-navy-800"
                >
                  <Send className="h-4 w-4 text-electric-400" />
                  <span>Kirim via WhatsApp</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
