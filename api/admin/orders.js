import { requireAdmin } from '../_lib/auth.js';
import { getDbAdapter } from '../_lib/db/index.js';
import { readJsonBody, sendError, sendJson } from '../_lib/http.js';

const VALID_SHIPPING_STATUSES = [
  'MENUNGGU_PEMBAYARAN',
  'DIPROSES',
  'DIKIRIM',
  'SELESAI',
  'DIBATALKAN'
];

export default async function handler(req, res) {
  const admin = requireAdmin(req, res);
  if (!admin) return;

  const db = getDbAdapter();

  if (req.method === 'GET') {
    try {
      const { status = '', search = '', page = '1', limit = '25' } = req.query || {};
      const result = await db.listOrders({
        status: String(status),
        search: String(search),
        page: Number(page) || 1,
        limit: Number(limit) || 25
      });
      return sendJson(res, 200, { ok: true, ...result });
    } catch (err) {
      return sendError(res, 500, err.message || 'Gagal memuat daftar pesanan.');
    }
  }

  if (req.method === 'PATCH') {
    try {
      const body = await readJsonBody(req);
      const { orderNumber, shippingStatus, paymentStatus } = body;

      if (!orderNumber) {
        return sendError(res, 400, 'orderNumber wajib diisi.');
      }
      if (shippingStatus && !VALID_SHIPPING_STATUSES.includes(shippingStatus)) {
        return sendError(res, 400, 'Status pengiriman tidak valid.');
      }

      const updated = await db.updateOrderByAdmin(String(orderNumber), {
        shippingStatus,
        paymentStatus
      });
      if (!updated) {
        return sendError(res, 404, 'Pesanan tidak ditemukan.');
      }

      return sendJson(res, 200, { ok: true, order: updated });
    } catch (err) {
      if (err.message === 'INVALID_JSON') {
        return sendError(res, 400, 'Format JSON tidak valid.');
      }
      return sendError(res, 500, err.message || 'Gagal memperbarui status pesanan.');
    }
  }

  return sendError(res, 405, 'Method not allowed');
}
