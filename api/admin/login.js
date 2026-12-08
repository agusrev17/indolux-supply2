import { setAuthCookie, signToken, verifyPassword } from '../_lib/auth.js';
import { getDbAdapter } from '../_lib/db/index.js';
import { readJsonBody, sendError, sendJson } from '../_lib/http.js';
import { checkRateLimit } from '../_lib/rateLimit.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendError(res, 405, 'Method not allowed');
  }

  if (!checkRateLimit(req, res, { key: 'admin_login', limit: 10, windowMs: 60_000 })) {
    return;
  }

  try {
    const body = await readJsonBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return sendError(res, 400, 'Email dan password wajib diisi.');
    }

    const db = getDbAdapter();
    const admin = await db.getAdminByEmail(email);

    if (!admin || !verifyPassword(password, admin.passwordHash)) {
      return sendError(res, 401, 'Email atau password salah.');
    }

    const token = signToken({
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role
    });

    setAuthCookie(res, token);

    return sendJson(res, 200, {
      ok: true,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (err) {
    if (err.message === 'INVALID_JSON') {
      return sendError(res, 400, 'Format JSON tidak valid.');
    }
    return sendError(res, 500, err.message || 'Gagal memproses login admin.');
  }
}
