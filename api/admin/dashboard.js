import { requireAdmin } from '../_lib/auth.js';
import { getDbAdapter } from '../_lib/db/index.js';
import { sendError, sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendError(res, 405, 'Method not allowed');
  }

  const admin = requireAdmin(req, res);
  if (!admin) return;

  try {
    const db = getDbAdapter();
    const stats = await db.getDashboardStats();
    return sendJson(res, 200, { ok: true, stats });
  } catch (err) {
    return sendError(res, 500, err.message || 'Gagal memuat statistik dashboard.');
  }
}
