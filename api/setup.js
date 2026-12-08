import crypto from 'node:crypto';
import { hashPassword } from './_lib/auth.js';
import { getDbAdapter } from './_lib/db/index.js';
import { readJsonBody, sendError, sendJson } from './_lib/http.js';
import { checkRateLimit } from './_lib/rateLimit.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendError(res, 405, 'Method not allowed');
  }

  if (!checkRateLimit(req, res, { key: 'setup', limit: 5, windowMs: 60_000 })) {
    return;
  }

  try {
    const setupToken = process.env.SETUP_SECRET_TOKEN;
    if (!setupToken) {
      return sendError(res, 500, 'SETUP_SECRET_TOKEN belum dikonfigurasi di server.');
    }

    const body = await readJsonBody(req);
    const providedToken = String(body.setupToken || req.headers['x-setup-token'] || '');
    const a = Buffer.from(providedToken);
    const b = Buffer.from(setupToken);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return sendError(res, 403, 'Token setup tidak valid.');
    }

    const db = getDbAdapter();
    await db.ensureSchema();
    const { seededProducts } = await db.seedInitialData();

    const adminCount = await db.countAdmins();
    let adminCreated = null;

    if (adminCount === 0) {
      const { name = 'Administrator IndoLux', email, password } = body;
      if (!email || !password || String(password).length < 8) {
        return sendError(res, 400, 'Email dan password (minimal 8 karakter) wajib diisi untuk membuat admin pertama.');
      }
      const passwordHash = hashPassword(String(password));
      adminCreated = await db.createAdmin({
        name: String(name).trim(),
        email: String(email).trim(),
        passwordHash,
        role: 'superadmin'
      });
    }

    return sendJson(res, 200, {
      ok: true,
      message: 'Inisialisasi database IndoLux Supply berhasil.',
      seededProducts,
      adminCreated: adminCreated ? { id: adminCreated.id, email: adminCreated.email } : null,
      alreadyHadAdmin: adminCount > 0
    });
  } catch (err) {
    if (err.message === 'INVALID_JSON') {
      return sendError(res, 400, 'Format JSON tidak valid.');
    }
    return sendError(res, 500, err.message || 'Gagal menjalankan setup database.');
  }
}
