import { requireAdmin } from '../_lib/auth.js';
import { getDbAdapter } from '../_lib/db/index.js';
import { readJsonBody, sendError, sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  const admin = requireAdmin(req, res);
  if (!admin) return;

  const db = getDbAdapter();

  if (req.method === 'GET') {
    try {
      const settings = await db.getSettings();
      return sendJson(res, 200, { ok: true, settings });
    } catch (err) {
      return sendError(res, 500, err.message || 'Gagal memuat pengaturan.');
    }
  }

  if (req.method === 'PUT') {
    try {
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
    } catch (err) {
      if (err.message === 'INVALID_JSON') {
        return sendError(res, 400, 'Format JSON tidak valid.');
      }
      return sendError(res, 500, err.message || 'Gagal menyimpan pengaturan.');
    }
  }

  return sendError(res, 405, 'Method not allowed');
}
