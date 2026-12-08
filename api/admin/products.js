import crypto from 'node:crypto';
import { requireAdmin } from '../_lib/auth.js';
import { getDbAdapter } from '../_lib/db/index.js';
import { readJsonBody, sendError, sendJson } from '../_lib/http.js';
import { slugify, validateProductPayload } from '../_lib/validate.js';

export default async function handler(req, res) {
  const admin = requireAdmin(req, res);
  if (!admin) return;

  const db = getDbAdapter();

  if (req.method === 'GET') {
    try {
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
    } catch (err) {
      return sendError(res, 500, err.message || 'Gagal memuat daftar produk admin.');
    }
  }

  if (req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const errors = validateProductPayload(body, false);
      if (errors.length > 0) {
        return sendError(res, 400, errors[0], errors);
      }

      let baseSlug = slugify(body.slug || body.name);
      if (!baseSlug) baseSlug = `produk-${crypto.randomBytes(3).toString('hex')}`;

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
    } catch (err) {
      if (err.message === 'INVALID_JSON') {
        return sendError(res, 400, 'Format JSON tidak valid.');
      }
      return sendError(res, 500, err.message || 'Gagal menambahkan produk.');
    }
  }

  return sendError(res, 405, 'Method not allowed');
}
