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

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function normalizeWhatsApp(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  return `62${digits}`;
}

export function validateProductPayload(body, isUpdate = false) {
  const errors = [];

  if (!isUpdate || body.name !== undefined) {
    if (!body.name || String(body.name).trim().length < 3) {
      errors.push('Nama produk minimal 3 karakter.');
    }
  }

  if (!isUpdate || body.price !== undefined) {
    const price = Number(body.price);
    if (!Number.isFinite(price) || price <= 0) {
      errors.push('Harga produk harus lebih besar dari 0.');
    }
  }

  if (!isUpdate || body.category !== undefined) {
    if (!PRODUCT_CATEGORIES.includes(body.category)) {
      errors.push('Kategori produk tidak valid.');
    }
  }

  if (!isUpdate || body.stock !== undefined) {
    const stock = Number(body.stock);
    if (!Number.isInteger(stock) || stock < 0) {
      errors.push('Stok harus berupa bilangan bulat >= 0.');
    }
  }

  if (body.images !== undefined && !Array.isArray(body.images)) {
    errors.push('Format gambar produk harus berupa array URL.');
  }

  if (body.specs !== undefined && (typeof body.specs !== 'object' || Array.isArray(body.specs))) {
    errors.push('Spesifikasi produk harus berupa objek key-value.');
  }

  return errors;
}

export function validateCheckoutPayload(body) {
  const errors = [];
  if (!body.customerName || String(body.customerName).trim().length < 2) {
    errors.push('Nama lengkap wajib diisi.');
  }
  const waDigits = String(body.customerWhatsapp || '').replace(/\D/g, '');
  if (waDigits.length < 9 || waDigits.length > 15) {
    errors.push('Nomor WhatsApp tidak valid.');
  }
  if (body.customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(body.customerEmail).trim())) {
    errors.push('Format email tidak valid.');
  }
  if (!body.address || String(body.address).trim().length < 8) {
    errors.push('Alamat lengkap wajib diisi (minimal 8 karakter).');
  }
  if (!body.city || String(body.city).trim().length < 3) {
    errors.push('Kota/Kabupaten wajib diisi.');
  }
  if (!Array.isArray(body.items) || body.items.length === 0) {
    errors.push('Keranjang belanja tidak boleh kosong.');
  } else {
    for (const item of body.items) {
      if (!item.productId || !Number.isInteger(Number(item.quantity)) || Number(item.quantity) <= 0) {
        errors.push('Item keranjang tidak valid.');
        break;
      }
    }
  }
  return errors;
}
