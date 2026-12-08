import { requireAdmin } from '../../_lib/auth.js';
import { getDbAdapter } from '../../_lib/db/index.js';
import { readJsonBody, sendError, sendJson } from '../../_lib/http.js';
import { slugify, validateProductPayload } from '../../_lib/validate.js';

export default async function handler(req, res) {
  const admin = requireAdmin(req, res);
  if (!admin) return;

  const id = req.query?.id;
  if (!id || !/^\d+$/.test(String(id))) {
    return sendError(res, 400, 'ID produk tidak valid.');
  }

  const db = getDbAdapter();

  if (req.method === 'GET') {
    try {
      const product = await db.getProductByIdOrSlug(Number(id), true);
      if (!product) return sendError(res, 404, 'Produk tidak ditemukan.');
      return sendJson(res, 200, { ok: true, product });
    } catch (err) {
      return sendError(res, 500, err.message || 'Gagal mengambil data produk.');
    }
  }

  if (req.method === 'PUT') {
    try {
      const body = await readJsonBody(req);
      const errors = validateProductPayload(body, true);
      if (errors.length > 0) {
        return sendError(res, 400, errors[0], errors);
      }

      const payload = { ...body };
      if (body.slug) {
        payload.slug = slugify(body.slug);
      }
      if (body.name && !body.slug) {
        payload.name = String(body.name).trim();
      }
      if (Array.isArray(body.images)) {
        payload.images = body.images.filter(Boolean);
      }

      const updated = await db.updateProduct(Number(id), payload);
      if (!updated) return sendError(res, 404, 'Produk tidak ditemukan.');
      return sendJson(res, 200, { ok: true, product: updated });
    } catch (err) {
      if (err.message === 'INVALID_JSON') {
        return sendError(res, 400, 'Format JSON tidak valid.');
      }
      return sendError(res, 500, err.message || 'Gagal memperbarui produk.');
    }
  }

  if (req.method === 'DELETE') {
    try {
      const deleted = await db.deleteProduct(Number(id));
      if (!deleted) return sendError(res, 404, 'Produk tidak ditemukan.');
      return sendJson(res, 200, { ok: true });
    } catch (err) {
      return sendError(res, 500, err.message || 'Gagal menghapus produk.');
    }
  }

  return sendError(res, 405, 'Method not allowed');
}
