export const PRODUCT_CATEGORIES = [
  'Lampu LED',
  'Lampu dekorasi',
  'Sakelar listrik',
  'Stop kontak',
  'Kabel listrik',
  'Obeng dan perkakas',
  'MCB',
  'Peralatan instalasi listrik',
  'Aksesoris elektronik'
];

export function formatIDR(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(num);
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(dateStr));
}

export function buildWhatsAppUrl(phone, message = '') {
  const digits = String(phone || '08169651164').replace(/\D/g, '');
  const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits.startsWith('62') ? digits : `62${digits}`;
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${normalized}${text}`;
}

export const PAYMENT_STATUS_META = {
  PENDING: { label: 'Menunggu Pembayaran', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  PAID: { label: 'Lunas', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  FAILED: { label: 'Gagal', badge: 'bg-rose-50 text-rose-700 border-rose-200' },
  EXPIRED: { label: 'Kedaluwarsa', badge: 'bg-slate-100 text-slate-600 border-slate-200' }
};

export const SHIPPING_STATUS_META = {
  MENUNGGU_PEMBAYARAN: { label: 'Menunggu Pembayaran', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  DIPROSES: { label: 'Sedang Diproses', badge: 'bg-blue-50 text-blue-700 border-blue-200' },
  DIKIRIM: { label: 'Dalam Pengiriman', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  SELESAI: { label: 'Selesai', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  DIBATALKAN: { label: 'Dibatalkan', badge: 'bg-rose-50 text-rose-700 border-rose-200' }
};
