import { getDbAdapter } from '../_lib/db/index.js';
import { verifyDokuWebhookSignature } from '../_lib/doku.js';
import { readRawBody, sendError, sendJson } from '../_lib/http.js';

function mapDokuStatus(rawStatus) {
  const s = String(rawStatus || '').toUpperCase();
  if (s === 'SUCCESS' || s === 'PAID' || s === 'SETTLED') return 'PAID';
  if (s === 'EXPIRED') return 'EXPIRED';
  if (s === 'FAILED' || s === 'CANCELLED' || s === 'REJECTED') return 'FAILED';
  return 'PENDING';
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendError(res, 405, 'Method not allowed');
  }

  try {
    const rawBody = await readRawBody(req);
    const verification = verifyDokuWebhookSignature(req, rawBody);

    if (!verification.valid) {
      return sendError(res, 401, verification.reason || 'Signature DOKU tidak valid.');
    }

    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return sendError(res, 400, 'Payload webhook bukan JSON valid.');
    }

    const invoiceNumber = payload?.order?.invoice_number;
    const txStatus = mapDokuStatus(payload?.transaction?.status);
    const dokuTransactionId =
      payload?.transaction?.original_request_id ||
      payload?.transaction?.id ||
      req.headers['request-id'] ||
      '';

    if (!invoiceNumber) {
      return sendError(res, 400, 'invoice_number tidak ditemukan pada payload DOKU.');
    }

    const db = getDbAdapter();
    const order = await db.getOrderByNumber(invoiceNumber);
    if (!order) {
      return sendError(res, 404, `Pesanan ${invoiceNumber} tidak ditemukan.`);
    }

    // Verify amount matches order total
    const paidAmount = Number(payload?.order?.amount || 0);
    if (paidAmount > 0 && Math.round(paidAmount) !== Math.round(order.totalAmount)) {
      return sendError(res, 400, 'Nominal pembayaran tidak sesuai dengan total pesanan.');
    }

    const updated = await db.updateOrderFromWebhook(invoiceNumber, {
      paymentStatus: txStatus,
      dokuTransactionId: String(dokuTransactionId)
    });

    return sendJson(res, 200, {
      ok: true,
      orderNumber: updated.orderNumber,
      paymentStatus: updated.paymentStatus,
      shippingStatus: updated.shippingStatus
    });
  } catch (err) {
    return sendError(res, 500, err.message || 'Gagal memproses notifikasi DOKU.');
  }
}
