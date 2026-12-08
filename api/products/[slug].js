import { getDbAdapter } from '../_lib/db/index.js';
import { sendError, sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendError(res, 405, 'Method not allowed');
  }

  try {
    const slug = req.query?.slug;
    if (!slug) {
      return sendError(res, 400, 'Parameter produk tidak ditemukan.');
    }

    const db = getDbAdapter();
    const product = await db.getProductByIdOrSlug(String(slug), false);
    if (!product) {
      return sendError(res, 404, 'Produk tidak ditemukan.');
    }

    return sendJson(res, 200, { ok: true, product });
  } catch (err) {
    return sendError(res, 500, err.message || 'Gagal memuat detail produk.');
  }
}
