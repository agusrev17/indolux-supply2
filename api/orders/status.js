import { getDbAdapter } from '../_lib/db/index.js';
import { sendError, sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendError(res, 405, 'Method not allowed');
  }

  try {
    const orderNumber = String(req.query?.order || '').trim();
    if (!orderNumber) {
      return sendError(res, 400, 'Nomor pesanan wajib disertakan.');
    }

    const db = getDbAdapter();
    const order = await db.getOrderByNumber(orderNumber);
    if (!order) {
      return sendError(res, 404, 'Pesanan tidak ditemukan.');
    }

    // Return sanitized order status (never trust URL success query params!)
    return sendJson(res, 200, {
      ok: true,
      order: {
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        city: order.city,
        items: order.items,
        subtotal: order.subtotal,
        totalAmount: order.totalAmount,
        paymentStatus: order.paymentStatus,
        shippingStatus: order.shippingStatus,
        paymentUrl: order.paymentStatus === 'PENDING' ? order.dokuPaymentUrl : '',
        createdAt: order.createdAt,
        updatedAt: order.updatedAt
      }
    });
  } catch (err) {
    return sendError(res, 500, err.message || 'Gagal memeriksa status pesanan.');
  }
}
