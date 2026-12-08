import { clearAuthCookie } from '../_lib/auth.js';
import { sendError, sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendError(res, 405, 'Method not allowed');
  }
  clearAuthCookie(res);
  return sendJson(res, 200, { ok: true });
}
