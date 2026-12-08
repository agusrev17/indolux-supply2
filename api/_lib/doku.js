import crypto from 'node:crypto';

function getDokuConfig() {
  const env = (process.env.DOKU_ENV || 'sandbox').toLowerCase();
  const baseUrl = env === 'production' ? 'https://api.doku.com' : 'https://api-sandbox.doku.com';
  const clientId = process.env.DOKU_CLIENT_ID;
  const secretKey = process.env.DOKU_SECRET_KEY;

  if (!clientId || !secretKey) {
    throw new Error('DOKU_CLIENT_ID dan DOKU_SECRET_KEY belum dikonfigurasi pada server.');
  }

  return { env, baseUrl, clientId, secretKey };
}

export function generateDokuDigest(rawBody) {
  return crypto.createHash('sha256').update(rawBody, 'utf8').digest('base64');
}

export function generateDokuSignature({ clientId, requestId, timestamp, requestTarget, digest, secretKey }) {
  const componentString = [
    `Client-Id:${clientId}`,
    `Request-Id:${requestId}`,
    `Request-Timestamp:${timestamp}`,
    `Request-Target:${requestTarget}`,
    `Digest:${digest}`
  ].join('\n');

  const hmac = crypto.createHmac('sha256', secretKey).update(componentString, 'utf8').digest('base64');
  return `HMACSHA256=${hmac}`;
}

/**
 * Membuat transaksi DOKU Checkout API v1 (QRIS, VA, E-Wallet, Kartu Kredit/Debit sesuai aktivasi merchant).
 */
export async function createDokuCheckoutTransaction({ order, siteUrl }) {
  const { baseUrl, clientId, secretKey } = getDokuConfig();
  const requestTarget = '/checkout/v1/payment';
  const requestId = crypto.randomUUID();
  const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');

  const lineItems = order.items.map((item) => ({
    name: String(item.name).slice(0, 100),
    price: Math.round(Number(item.price)),
    quantity: Number(item.quantity)
  }));

  const payload = {
    order: {
      amount: Math.round(Number(order.totalAmount)),
      invoice_number: order.orderNumber,
      currency: 'IDR',
      callback_url: `${siteUrl}/checkout/status?order=${encodeURIComponent(order.orderNumber)}`,
      callback_url_cancel: `${siteUrl}/checkout/status?order=${encodeURIComponent(order.orderNumber)}&cancelled=1`,
      auto_redirect: true,
      disable_retry_payment: false,
      line_items: lineItems
    },
    payment: {
      payment_due_date: 60 // 60 menit batas waktu pembayaran
    },
    customer: {
      id: order.customerWhatsapp,
      name: String(order.customerName).slice(0, 100),
      email: order.customerEmail || 'pelanggan@indoluxsupply.id',
      phone: order.customerWhatsapp,
      address: String(order.address).slice(0, 200),
      country: 'ID'
    }
  };

  const rawBody = JSON.stringify(payload);
  const digest = generateDokuDigest(rawBody);
  const signature = generateDokuSignature({
    clientId,
    requestId,
    timestamp,
    requestTarget,
    digest,
    secretKey
  });

  const response = await fetch(`${baseUrl}${requestTarget}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Client-Id': clientId,
      'Request-Id': requestId,
      'Request-Timestamp': timestamp,
      Signature: signature
    },
    body: rawBody
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result?.response?.payment?.url) {
    const errMsg = result?.error?.message || result?.message || 'Gagal membuat sesi pembayaran DOKU.';
    throw new Error(errMsg);
  }

  return {
    requestId,
    paymentUrl: result.response.payment.url,
    rawResponse: result
  };
}

/**
 * Verifikasi Signature Callback / HTTP Notification dari DOKU.
 */
export function verifyDokuWebhookSignature(req, rawBody) {
  const { clientId: configuredClientId, secretKey } = getDokuConfig();

  const headerClientId = req.headers['client-id'];
  const requestId = req.headers['request-id'];
  const timestamp = req.headers['request-timestamp'];
  const receivedSignature = req.headers['signature'];
  const requestTarget = req.url?.split('?')[0] || '/api/webhooks/doku';

  if (!headerClientId || !requestId || !timestamp || !receivedSignature) {
    return { valid: false, reason: 'Header signature DOKU tidak lengkap.' };
  }

  if (headerClientId !== configuredClientId) {
    return { valid: false, reason: 'Client-Id tidak cocok.' };
  }

  const digest = generateDokuDigest(rawBody);
  const expectedSignature = generateDokuSignature({
    clientId: headerClientId,
    requestId,
    timestamp,
    requestTarget,
    digest,
    secretKey
  });

  const recvBuf = Buffer.from(String(receivedSignature));
  const expBuf = Buffer.from(expectedSignature);

  if (recvBuf.length !== expBuf.length || !crypto.timingSafeEqual(recvBuf, expBuf)) {
    return { valid: false, reason: 'Signature webhook DOKU tidak valid.' };
  }

  return { valid: true };
}
