import crypto from 'node:crypto';
import { requireAdmin } from '../_lib/auth.js';
import { readJsonBody, sendError, sendJson } from '../_lib/http.js';
import { checkRateLimit } from '../_lib/rateLimit.js';

const ALLOWED_MIME_PREFIXES = ['data:image/jpeg;base64,', 'data:image/png;base64,', 'data:image/webp;base64,'];
const MAX_BASE64_BYTES = 5_500_000; // ~4MB binary image

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendError(res, 405, 'Method not allowed');
  }

  const admin = requireAdmin(req, res);
  if (!admin) return;

  if (!checkRateLimit(req, res, { key: 'admin_upload', limit: 20, windowMs: 60_000 })) {
    return;
  }

  try {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return sendError(
        res,
        500,
        'Konfigurasi Cloudinary (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) belum lengkap.'
      );
    }

    const body = await readJsonBody(req);
    const dataUri = String(body.file || '');

    if (!ALLOWED_MIME_PREFIXES.some((prefix) => dataUri.startsWith(prefix))) {
      return sendError(res, 400, 'Format file tidak didukung. Gunakan JPG, PNG, atau WEBP.');
    }
    if (dataUri.length > MAX_BASE64_BYTES) {
      return sendError(res, 400, 'Ukuran gambar terlalu besar (maksimal 4 MB).');
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = 'indolux-supply/products';
    const stringToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash('sha1').update(stringToSign).digest('hex');

    const form = new URLSearchParams();
    form.append('file', dataUri);
    form.append('folder', folder);
    form.append('timestamp', String(timestamp));
    form.append('api_key', apiKey);
    form.append('signature', signature);

    const cloudRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: 'POST',
      body: form
    });

    const cloudJson = await cloudRes.json().catch(() => ({}));
    if (!cloudRes.ok || !cloudJson.secure_url) {
      return sendError(res, 502, cloudJson?.error?.message || 'Gagal mengunggah gambar ke Cloudinary.');
    }

    return sendJson(res, 200, {
      ok: true,
      url: cloudJson.secure_url,
      publicId: cloudJson.public_id
    });
  } catch (err) {
    if (err.message === 'INVALID_JSON') {
      return sendError(res, 400, 'Format JSON tidak valid.');
    }
    return sendError(res, 500, err.message || 'Gagal mengunggah gambar.');
  }
}
