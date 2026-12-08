import { getDbAdapter } from '../_lib/db/index.js';
import { sendError, sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendError(res, 405, 'Method not allowed');
  }

  try {
    const db = getDbAdapter();
    const {
      category = '',
      search = '',
      sort = 'newest',
      page = '1',
      limit = '12',
      featured = 'false'
    } = req.query || {};

    const result = await db.listProducts({
      category: String(category),
      search: String(search),
      sort: String(sort),
      page: Number(page) || 1,
      limit: Number(limit) || 12,
      includeInactive: false,
      featuredOnly: featured === 'true'
    });

    return sendJson(res, 200, { ok: true, ...result });
  } catch (err) {
    return sendError(res, 500, err.message || 'Gagal memuat daftar produk.');
  }
}
