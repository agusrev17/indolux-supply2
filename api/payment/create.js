import crypto from 'node:crypto';
import { getDbAdapter } from '../_lib/db/index.js';
import { createDokuCheckoutTransaction } from '../_lib/doku.js';
import { readJsonBody, sendError, sendJson } from '../_lib/http.js';
import { checkRateLimit } from '../_lib/rateLimit.js';
import { normalizeWhatsApp, validateCheckoutPayload } from '../_lib/validate.js';

function buildOrderNumber() {
  const now = new Date();
  const ymd = now.toISOString().slice(0, 10).replace(/-/g, '');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `INV-INDOLUX-${ymd}-${rand}`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendError(res, 405, 'Method not allowed');
  }

  if (!checkRateLimit(req, res, { key: 'payment_create', limit: 15, windowMs: 60_000 })) {
    return;
  }

  try {
    const body = await readJsonBody(req);
    const errors = validateCheckoutPayload(body);
    if (errors.length > 0) {
      return sendError(res, 400, errors[0], errors);
    }

    const db = getDbAdapter();
    const requestedIds = [...new Set(body.items.map((i) => Number(i.productId)))];
    const dbProducts = await db.getProductsByIds(requestedIds);
    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    const verifiedItems = [];
    let subtotal = 0;

    for (const item of body.items) {
      const pid = Number(item.productId);
      const qty = Number(item.quantity);
      const prod = productMap.get(pid);

      if (!prod || !prod.isActive) {
        return sendError(res, 400, `Produk ID ${pid} tidak tersedia.`);
      }
      if (prod.stock < qty) {
        return sendError(
          res,
          400,
          `Stok "${prod.name}" tidak mencukupi (tersisa ${prod.stock} unit).`
        );
      }

      const lineTotal = prod.price * qty;
      subtotal += lineTotal;
      verifiedItems.push({
        productId: prod.id,
        name: prod.name,
        slug: prod.slug,
        price: prod.price,
        quantity: qty,
        image: prod.images?.[0] || '',
        lineTotal
      });
    }

    const totalAmount = subtotal;
    const orderNumber = buildOrderNumber();

    const order = await db.createOrder({
      orderNumber,
      customerName: String(body.customerName).trim(),
      customerWhatsapp: normalizeWhatsApp(body.customerWhatsapp),
      customerEmail: body.customerEmail ? String(body.customerEmail).trim() : '',
      address: String(body.address).trim(),
      city: String(body.city).trim(),
      notes: body.notes ? String(body.notes).trim() : '',
      items: verifiedItems,
      subtotal,
      totalAmount,
      paymentMethod: 'DOKU',
      paymentStatus: 'PENDING',
      shippingStatus: 'MENUNGGU_PEMBAYARAN'
    });

    const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000';
    const proto = req.headers['x-forwarded-proto'] || (host.includes('localhost') ? 'http' : 'https');
    const siteUrl = (process.env.SITE_URL || `${proto}://${host}`).replace(/\/$/, '');

    const dokuResult = await createDokuCheckoutTransaction({ order, siteUrl });

    await db.updateOrderPaymentInit(orderNumber, {
      dokuRequestId: dokuResult.requestId,
      dokuPaymentUrl: dokuResult.paymentUrl
    });

    return sendJson(res, 201, {
      ok: true,
      orderNumber,
      totalAmount,
      paymentUrl: dokuResult.paymentUrl
    });
  } catch (err) {
    if (err.message === 'INVALID_JSON') {
      return sendError(res, 400, 'Format JSON tidak valid.');
    }
    return sendError(res, 500, err.message || 'Gagal memproses transaksi pembayaran.');
  }
}
