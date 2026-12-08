import { requireAdmin } from '../_lib/auth.js';
import { sendError, sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendError(res, 405, 'Method not allowed');
  }

  const admin = requireAdmin(req, res);
  if (!admin) return;

  return sendJson(res, 200, {
    ok: true,
    admin: {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role
    }
  });
}
