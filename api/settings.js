import { getDbAdapter } from './_lib/db/index.js';
import { sendError, sendJson } from './_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendError(res, 405, 'Method not allowed');
  }

  try {
    const db = getDbAdapter();
    const settings = await db.getSettings();
    return sendJson(res, 200, { ok: true, settings });
  } catch (err) {
    return sendError(res, 500, err.message || 'Gagal memuat pengaturan toko.');
  }
}
