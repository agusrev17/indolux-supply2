import { getDbAdapter } from './_lib/db/index.js';

export default async function handler(req, res) {
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'indolux-supply.vercel.app';
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const baseUrl = (process.env.SITE_URL || `${proto}://${host}`).replace(/\/$/, '');

  const staticPaths = ['/', '/katalog', '/tentang', '/kontak'];
  let productUrls = [];

  try {
    const db = getDbAdapter();
    const { items } = await db.listProducts({ limit: 100, includeInactive: false });
    productUrls = items.map((p) => ({
      loc: `${baseUrl}/produk/${p.slug}`,
      lastmod: p.updatedAt ? new Date(p.updatedAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
    }));
  } catch {
    productUrls = [];
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticPaths
  .map(
    (path) => `  <url>
    <loc>${baseUrl}${path}</loc>
    <changefreq>weekly</changefreq>
    <priority>${path === '/' ? '1.0' : '0.8'}</priority>
  </url>`
  )
  .join('\n')}
${productUrls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate');
  res.end(xml);
}
