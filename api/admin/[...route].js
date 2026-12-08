import crypto from 'node:crypto';
import {
  clearAuthCookie,
  requireAdmin,
  setAuthCookie,
  signToken,
  verifyPassword
} from '../_lib/auth.js';
import { getDbAdapter } from '../_lib/db/index.js';
import { readJsonBody, sendError, sendJson } from '../_lib/http.js';
import { checkRateLimit } from '../_lib/rateLimit.js';
import { slugify, validateProductPayload } from '../_lib/validate.js';

const VALID_SHIPPING_STATUSES = [
  'MENUNGGU_PEMBAYARAN',
  'DIPROSES',
  'DIKIRIM',
  'SELESAI',
  'DIBATALKAN'
];
const ALLOWED_MIME_PREFIXES = [
  'data:image/jpeg;base64,',
  'data:image/png;base64,',
  'data:image/webp;base64,'
];
const MAX_BASE64_BYTES = 5_500_000;

function getSubPath(req) {
  const urlPath = (req.url || '').split('?')[0];
  return urlPath.replace(/^\/api\/admin\/?/, '').replace(/\/$/, '');
}

async function handleLogin(req, res) {
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed');
  if (!checkRateLimit(req, res, { key: 'admin_login', limit: 10, windowMs: 60_000 })) return;

  const body = await readJsonBody(req);
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  if (!email || !password) return sendError(res, 400, 'Email dan password wajib diisi.');

  const db = getDbAdapter();
  const admin = await db.getAdminByEmail(email);
  if (!admin || !verifyPassword(password, admin.passwordHash)) {
    return sendError(res, 401, 'Email atau password salah.');
  }

  const token = signToken({ id: admin.id, email: admin.email, name: admin.name, role: admin.role });
  setAuthCookie(res, token);
  return sendJson(res, 200, {
    ok: true,
    admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role }
  });
}

async function handleLogout(req, res) {
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed');
  clearAuthCookie(res);
  return sendJson(res, 200, { ok: true });
}

async function handleMe(req, res, admin) {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed');
  return sendJson(res, 200, {
    ok: true,
    admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role }
  });
}

async function handleDashboard(req, res) {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed');
  const db = getDbAdapter();
  const stats = await db.getDashboardStats();
  return sendJson(res, 200, { ok: true, stats });
}

async function handleProducts(req, res) {
  const db = getDbAdapter();
  if (req.method === 'GET') {
    const { category = '', search = '', sort = 'newest', page = '1', limit = '50' } = req.query || {};
    const result = await db.listProducts({
      category: String(category),
      search: String(search),
      sort: String(sort),
      page: Number(page) || 1,
      limit: Number(limit) || 50,
      includeInactive: true
    });
    return sendJson(res, 200, { ok: true, ...result });
  }

  if (req.method === 'POST') {
    const body = await readJsonBody(req);
    const errors = validateProductPayload(body, false);
    if (errors.length > 0) return sendError(res, 400, errors[0], errors);

    let baseSlug = slugify(body.slug || body.name) || `produk-${crypto.randomBytes(3).toString('hex')}`;
    const existing = await db.getProductByIdOrSlug(baseSlug, true);
    const finalSlug = existing ? `${baseSlug}-${crypto.randomBytes(2).toString('hex')}` : baseSlug;

    const product = await db.createProduct({
      name: String(body.name).trim(),
      slug: finalSlug,
      price: Number(body.price),
      category: body.category,
      stock: Number(body.stock),
      isActive: body.isActive !== false,
      isFeatured: Boolean(body.isFeatured),
      description: String(body.description || '').trim(),
      specs: body.specs || {},
      images: Array.isArray(body.images) ? body.images.filter(Boolean) : []
    });
    return sendJson(res, 201, { ok: true, product });
  }

  return sendError(res, 405, 'Method not allowed');
}

async function handleProductById(req, res, id) {
  if (!/^\d+$/.test(String(id))) return sendError(res, 400, 'ID produk tidak valid.');
  const db = getDbAdapter();

  if (req.method === 'GET') {
    const product = await db.getProductByIdOrSlug(Number(id), true);
    if (!product) return sendError(res, 404, 'Produk tidak ditemukan.');
    return sendJson(res, 200, { ok: true, product });
  }

  if (req.method === 'PUT') {
    const body = await readJsonBody(req);
    const errors = validateProductPayload(body, true);
    if (errors.length > 0) return sendError(res, 400, errors[0], errors);

    const payload = { ...body };
    if (body.slug) payload.slug = slugify(body.slug);
    if (body.name && !body.slug) payload.name = String(body.name).trim();
    if (Array.isArray(body.images)) payload.images = body.images.filter(Boolean);

    const updated = await db.updateProduct(Number(id), payload);
    if (!updated) return sendError(res, 404, 'Produk tidak ditemukan.');
    return sendJson(res, 200, { ok: true, product: updated });
  }

  if (req.method === 'DELETE') {
    const deleted = await db.deleteProduct(Number(id));
    if (!deleted) return sendError(res, 404, 'Produk tidak ditemukan.');
    return sendJson(res, 200, { ok: true });
  }

  return sendError(res, 405, 'Method not allowed');
}

async function handleOrders(req, res) {
  const db = getDbAdapter();
  if (req.method === 'GET') {
    const { status = '', search = '', page = '1', limit = '25' } = req.query || {};
    const result = await db.listOrders({
      status: String(status),
      search: String(search),
      page: Number(page) || 1,
      limit: Number(limit) || 25
    });
    return sendJson(res, 200, { ok: true, ...result });
  }

  if (req.method === 'PATCH') {
    const body = await readJsonBody(req);
    const { orderNumber, shippingStatus, paymentStatus } = body;
    if (!orderNumber) return sendError(res, 400, 'orderNumber wajib diisi.');
    if (shippingStatus && !VALID_SHIPPING_STATUSES.includes(shippingStatus)) {
      return sendError(res, 400, 'Status pengiriman tidak valid.');
    }
    const updated = await db.updateOrderByAdmin(String(orderNumber), { shippingStatus, paymentStatus });
    if (!updated) return sendError(res, 404, 'Pesanan tidak ditemukan.');
    return sendJson(res, 200, { ok: true, order: updated });
  }

  return sendError(res, 405, 'Method not allowed');
}

async function handleSettings(req, res) {
  const db = getDbAdapter();
  if (req.method === 'GET') {
    const settings = await db.getSettings();
    return sendJson(res, 200, { ok: true, settings });
  }

  if (req.method === 'PUT') {
    const body = await readJsonBody(req);
    if (!body.brandName || !body.businessName || !body.address || !body.email || !body.whatsapp) {
      return sendError(res, 400, 'Nama brand, nama usaha, alamat, email, dan WhatsApp wajib diisi.');
    }
    const settings = await db.updateSettings({
      brandName: String(body.brandName).trim(),
      businessName: String(body.businessName).trim(),
      address: String(body.address).trim(),
      email: String(body.email).trim(),
      whatsapp: String(body.whatsapp).trim(),
      tagline: String(body.tagline || '').trim(),
      description: String(body.description || '').trim(),
      operationalHours: String(body.operationalHours || '').trim()
    });
    return sendJson(res, 200, { ok: true, settings });
  }

  return sendError(res, 405, 'Method not allowed');
}

async function handleUpload(req, res) {
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed');
  if (!checkRateLimit(req, res, { key: 'admin_upload', limit: 20, windowMs: 60_000 })) return;

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    return sendError(res, 500, 'Konfigurasi Cloudinary belum lengkap.');
  }

  const body = await readJsonBody(req);
  const dataUri = String(body.file || '');
  if (!ALLOWED_MIME_PREFIXES.some((prefix) => dataUri.startsWith(prefix))) {
    return sendError(res, 400, 'Format file tidak didukung. Gunakan JPG, PNG, atau WEBP.');
  }
  if (dataUri.length > MAX_BASE64_BYTES) {
    return sendError(res, 400, 'Ukuran gambar terlalu besar (maksimal 4 MB).');
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = 'indolux-supply/products';
  const signature = crypto
    .createHash('sha1')
    .update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`)
    .digest('hex');

  const form = new URLSearchParams();
  form.append('file', dataUri);
  form.append('folder', folder);
  form.append('timestamp', String(timestamp));
  form.append('api_key', apiKey);
  form.append('signature', signature);

  const cloudRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body: form
  });
  const cloudJson = await cloudRes.json().catch(() => ({}));
  if (!cloudRes.ok || !cloudJson.secure_url) {
    return sendError(res, 502, cloudJson?.error?.message || 'Gagal mengunggah gambar ke Cloudinary.');
  }

  return sendJson(res, 200, { ok: true, url: cloudJson.secure_url, publicId: cloudJson.public_id });
}

export default async function handler(req, res) {
  try {
    const subPath = getSubPath(req);
    if (subPath === 'login') return await handleLogin(req, res);
    if (subPath === 'logout') return await handleLogout(req, res);

    const admin = requireAdmin(req, res);
    if (!admin) return;

    if (subPath === 'me') return await handleMe(req, res, admin);
    if (subPath === 'dashboard') return await handleDashboard(req, res);
    if (subPath === 'products') return await handleProducts(req, res);
    if (subPath.startsWith('products/')) return await handleProductById(req, res, subPath.slice(9));
    if (subPath === 'orders') return await handleOrders(req, res);
    if (subPath === 'settings') return await handleSettings(req, res);
    if (subPath === 'upload') return await handleUpload(req, res);

    return sendError(res, 404, 'Endpoint admin tidak ditemukan.');
  } catch (err) {
    if (err.message === 'INVALID_JSON') {
      return sendError(res, 400, 'Format JSON tidak valid.');
    }
    return sendError(res, 500, err.message || 'Terjadi kesalahan server.');
  }
}
