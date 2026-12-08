import { neon } from '@neondatabase/serverless';
import { DEFAULT_STORE_SETTINGS, INITIAL_PRODUCTS } from './seedData.js';

let schemaPromise = null;

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL belum dikonfigurasi pada environment variables.');
  }
  return neon(url);
}

function mapProduct(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    price: Number(row.price),
    category: row.category,
    stock: Number(row.stock),
    isActive: Boolean(row.is_active),
    isFeatured: Boolean(row.is_featured),
    description: row.description || '',
    specs: row.specs || {},
    images: Array.isArray(row.images) ? row.images : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function mapOrder(row) {
  if (!row) return null;
  return {
    id: row.id,
    orderNumber: row.order_number,
    customerName: row.customer_name,
    customerWhatsapp: row.customer_whatsapp,
    customerEmail: row.customer_email || '',
    address: row.address,
    city: row.city,
    notes: row.notes || '',
    items: Array.isArray(row.items) ? row.items : [],
    subtotal: Number(row.subtotal),
    totalAmount: Number(row.total_amount),
    paymentMethod: row.payment_method || 'DOKU',
    paymentStatus: row.payment_status,
    shippingStatus: row.shipping_status,
    dokuRequestId: row.doku_request_id || '',
    dokuTransactionId: row.doku_transaction_id || '',
    dokuPaymentUrl: row.doku_payment_url || '',
    stockDeducted: Boolean(row.stock_deducted),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export const neonAdapter = {
  async ensureSchema() {
    if (schemaPromise) return schemaPromise;
    schemaPromise = (async () => {
      const sql = getSql();
      await sql`
        CREATE TABLE IF NOT EXISTS products (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          slug TEXT UNIQUE NOT NULL,
          price INTEGER NOT NULL CHECK (price > 0),
          category TEXT NOT NULL,
          stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
          is_active BOOLEAN NOT NULL DEFAULT true,
          is_featured BOOLEAN NOT NULL DEFAULT false,
          description TEXT DEFAULT '',
          specs JSONB NOT NULL DEFAULT '{}'::jsonb,
          images JSONB NOT NULL DEFAULT '[]'::jsonb,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS orders (
          id SERIAL PRIMARY KEY,
          order_number TEXT UNIQUE NOT NULL,
          customer_name TEXT NOT NULL,
          customer_whatsapp TEXT NOT NULL,
          customer_email TEXT DEFAULT '',
          address TEXT NOT NULL,
          city TEXT NOT NULL,
          notes TEXT DEFAULT '',
          items JSONB NOT NULL DEFAULT '[]'::jsonb,
          subtotal INTEGER NOT NULL,
          total_amount INTEGER NOT NULL,
          payment_method TEXT NOT NULL DEFAULT 'DOKU',
          payment_status TEXT NOT NULL DEFAULT 'PENDING',
          shipping_status TEXT NOT NULL DEFAULT 'MENUNGGU_PEMBAYARAN',
          doku_request_id TEXT DEFAULT '',
          doku_transaction_id TEXT DEFAULT '',
          doku_payment_url TEXT DEFAULT '',
          stock_deducted BOOLEAN NOT NULL DEFAULT false,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS store_settings (
          id INTEGER PRIMARY KEY DEFAULT 1,
          brand_name TEXT NOT NULL,
          business_name TEXT NOT NULL,
          address TEXT NOT NULL,
          email TEXT NOT NULL,
          whatsapp TEXT NOT NULL,
          tagline TEXT DEFAULT '',
          description TEXT DEFAULT '',
          operational_hours TEXT DEFAULT '',
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS admins (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'admin',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
    })().catch((err) => {
      schemaPromise = null;
      throw err;
    });

    return schemaPromise;
  },

  async seedInitialData() {
    await this.ensureSchema();
    const sql = getSql();

    const existingSettings = await sql`SELECT id FROM store_settings WHERE id = 1`;
    if (existingSettings.length === 0) {
      await sql`
        INSERT INTO store_settings (id, brand_name, business_name, address, email, whatsapp, tagline, description, operational_hours)
        VALUES (
          1,
          ${DEFAULT_STORE_SETTINGS.brandName},
          ${DEFAULT_STORE_SETTINGS.businessName},
          ${DEFAULT_STORE_SETTINGS.address},
          ${DEFAULT_STORE_SETTINGS.email},
          ${DEFAULT_STORE_SETTINGS.whatsapp},
          ${DEFAULT_STORE_SETTINGS.tagline},
          ${DEFAULT_STORE_SETTINGS.description},
          ${DEFAULT_STORE_SETTINGS.operationalHours}
        )
      `;
    }

    const [{ count }] = await sql`SELECT COUNT(*)::int AS count FROM products`;
    let seededProducts = 0;
    if (count === 0) {
      for (const p of INITIAL_PRODUCTS) {
        await sql`
          INSERT INTO products (name, slug, price, category, stock, is_active, is_featured, description, specs, images)
          VALUES (
            ${p.name},
            ${p.slug},
            ${p.price},
            ${p.category},
            ${p.stock},
            ${p.isActive},
            ${p.isFeatured},
            ${p.description},
            ${JSON.stringify(p.specs)}::jsonb,
            ${JSON.stringify(p.images)}::jsonb
          )
          ON CONFLICT (slug) DO NOTHING
        `;
        seededProducts += 1;
      }
    }

    return { seededProducts };
  },

  async listProducts({
    category = '',
    search = '',
    sort = 'newest',
    page = 1,
    limit = 12,
    includeInactive = false,
    featuredOnly = false
  } = {}) {
    await this.ensureSchema();
    const sql = getSql();

    const safeLimit = Math.min(Math.max(Number(limit) || 12, 1), 100);
    const safePage = Math.max(Number(page) || 1, 1);
    const offset = (safePage - 1) * safeLimit;
    const searchLike = search ? `%${search.trim().toLowerCase()}%` : '';

    // Build dynamic filtering cleanly with parameterized neon queries
    const rows = await sql`
      SELECT *
      FROM products
      WHERE (${includeInactive}::boolean = true OR is_active = true)
        AND (${featuredOnly}::boolean = false OR is_featured = true)
        AND (${category}::text = '' OR category = ${category})
        AND (
          ${searchLike}::text = ''
          OR LOWER(name) LIKE ${searchLike}
          OR LOWER(description) LIKE ${searchLike}
          OR LOWER(category) LIKE ${searchLike}
        )
      ORDER BY
        CASE WHEN ${sort} = 'price_asc' THEN price END ASC,
        CASE WHEN ${sort} = 'price_desc' THEN price END DESC,
        CASE WHEN ${sort} = 'featured' THEN is_featured END DESC,
        created_at DESC,
        id DESC
      LIMIT ${safeLimit}
      OFFSET ${offset}
    `;

    const [{ total }] = await sql`
      SELECT COUNT(*)::int AS total
      FROM products
      WHERE (${includeInactive}::boolean = true OR is_active = true)
        AND (${featuredOnly}::boolean = false OR is_featured = true)
        AND (${category}::text = '' OR category = ${category})
        AND (
          ${searchLike}::text = ''
          OR LOWER(name) LIKE ${searchLike}
          OR LOWER(description) LIKE ${searchLike}
          OR LOWER(category) LIKE ${searchLike}
        )
    `;

    return {
      items: rows.map(mapProduct),
      total: Number(total),
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(Math.ceil(Number(total) / safeLimit), 1)
    };
  },

  async getProductByIdOrSlug(identifier, includeInactive = false) {
    await this.ensureSchema();
    const sql = getSql();
    const isNumeric = /^\d+$/.test(String(identifier));

    const rows = isNumeric
      ? await sql`
          SELECT * FROM products
          WHERE id = ${Number(identifier)}
            AND (${includeInactive}::boolean = true OR is_active = true)
          LIMIT 1
        `
      : await sql`
          SELECT * FROM products
          WHERE slug = ${String(identifier)}
            AND (${includeInactive}::boolean = true OR is_active = true)
          LIMIT 1
        `;

    return mapProduct(rows[0]);
  },

  async getProductsByIds(ids) {
    await this.ensureSchema();
    const sql = getSql();
    if (!ids.length) return [];
    const rows = await sql`
      SELECT * FROM products
      WHERE id = ANY(${ids}::int[])
    `;
    return rows.map(mapProduct);
  },

  async createProduct(data) {
    await this.ensureSchema();
    const sql = getSql();
    const rows = await sql`
      INSERT INTO products (name, slug, price, category, stock, is_active, is_featured, description, specs, images)
      VALUES (
        ${data.name},
        ${data.slug},
        ${Math.round(Number(data.price))},
        ${data.category},
        ${Math.round(Number(data.stock))},
        ${data.isActive !== false},
        ${Boolean(data.isFeatured)},
        ${data.description || ''},
        ${JSON.stringify(data.specs || {})}::jsonb,
        ${JSON.stringify(data.images || [])}::jsonb
      )
      RETURNING *
    `;
    return mapProduct(rows[0]);
  },

  async updateProduct(id, data) {
    await this.ensureSchema();
    const sql = getSql();
    const existing = await this.getProductByIdOrSlug(id, true);
    if (!existing) return null;

    const rows = await sql`
      UPDATE products
      SET
        name = ${data.name ?? existing.name},
        slug = ${data.slug ?? existing.slug},
        price = ${data.price !== undefined ? Math.round(Number(data.price)) : existing.price},
        category = ${data.category ?? existing.category},
        stock = ${data.stock !== undefined ? Math.round(Number(data.stock)) : existing.stock},
        is_active = ${data.isActive !== undefined ? Boolean(data.isActive) : existing.isActive},
        is_featured = ${data.isFeatured !== undefined ? Boolean(data.isFeatured) : existing.isFeatured},
        description = ${data.description ?? existing.description},
        specs = ${JSON.stringify(data.specs ?? existing.specs)}::jsonb,
        images = ${JSON.stringify(data.images ?? existing.images)}::jsonb,
        updated_at = NOW()
      WHERE id = ${Number(id)}
      RETURNING *
    `;
    return mapProduct(rows[0]);
  },

  async deleteProduct(id) {
    await this.ensureSchema();
    const sql = getSql();
    const rows = await sql`DELETE FROM products WHERE id = ${Number(id)} RETURNING id`;
    return rows.length > 0;
  },

  async createOrder(orderData) {
    await this.ensureSchema();
    const sql = getSql();
    const rows = await sql`
      INSERT INTO orders (
        order_number, customer_name, customer_whatsapp, customer_email,
        address, city, notes, items, subtotal, total_amount,
        payment_method, payment_status, shipping_status,
        doku_request_id, doku_transaction_id, doku_payment_url
      )
      VALUES (
        ${orderData.orderNumber},
        ${orderData.customerName},
        ${orderData.customerWhatsapp},
        ${orderData.customerEmail || ''},
        ${orderData.address},
        ${orderData.city},
        ${orderData.notes || ''},
        ${JSON.stringify(orderData.items)}::jsonb,
        ${Math.round(orderData.subtotal)},
        ${Math.round(orderData.totalAmount)},
        ${orderData.paymentMethod || 'DOKU'},
        ${orderData.paymentStatus || 'PENDING'},
        ${orderData.shippingStatus || 'MENUNGGU_PEMBAYARAN'},
        ${orderData.dokuRequestId || ''},
        ${orderData.dokuTransactionId || ''},
        ${orderData.dokuPaymentUrl || ''}
      )
      RETURNING *
    `;
    return mapOrder(rows[0]);
  },

  async updateOrderPaymentInit(orderNumber, { dokuRequestId, dokuPaymentUrl }) {
    await this.ensureSchema();
    const sql = getSql();
    const rows = await sql`
      UPDATE orders
      SET
        doku_request_id = ${dokuRequestId || ''},
        doku_payment_url = ${dokuPaymentUrl || ''},
        updated_at = NOW()
      WHERE order_number = ${orderNumber}
      RETURNING *
    `;
    return mapOrder(rows[0]);
  },

  async getOrderByNumber(orderNumber) {
    await this.ensureSchema();
    const sql = getSql();
    const rows = await sql`SELECT * FROM orders WHERE order_number = ${orderNumber} LIMIT 1`;
    return mapOrder(rows[0]);
  },

  async listOrders({ status = '', search = '', page = 1, limit = 20 } = {}) {
    await this.ensureSchema();
    const sql = getSql();
    const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
    const safePage = Math.max(Number(page) || 1, 1);
    const offset = (safePage - 1) * safeLimit;
    const searchLike = search ? `%${search.trim().toLowerCase()}%` : '';

    const rows = await sql`
      SELECT *
      FROM orders
      WHERE (${status}::text = '' OR payment_status = ${status})
        AND (
          ${searchLike}::text = ''
          OR LOWER(order_number) LIKE ${searchLike}
          OR LOWER(customer_name) LIKE ${searchLike}
          OR LOWER(customer_whatsapp) LIKE ${searchLike}
        )
      ORDER BY created_at DESC, id DESC
      LIMIT ${safeLimit}
      OFFSET ${offset}
    `;

    const [{ total }] = await sql`
      SELECT COUNT(*)::int AS total
      FROM orders
      WHERE (${status}::text = '' OR payment_status = ${status})
        AND (
          ${searchLike}::text = ''
          OR LOWER(order_number) LIKE ${searchLike}
          OR LOWER(customer_name) LIKE ${searchLike}
          OR LOWER(customer_whatsapp) LIKE ${searchLike}
        )
    `;

    return {
      items: rows.map(mapOrder),
      total: Number(total),
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(Math.ceil(Number(total) / safeLimit), 1)
    };
  },

  async updateOrderFromWebhook(orderNumber, { paymentStatus, dokuTransactionId }) {
    await this.ensureSchema();
    const sql = getSql();
    const existing = await this.getOrderByNumber(orderNumber);
    if (!existing) return null;

    let nextShipping = existing.shippingStatus;
    if (paymentStatus === 'PAID' && existing.shippingStatus === 'MENUNGGU_PEMBAYARAN') {
      nextShipping = 'DIPROSES';
    } else if ((paymentStatus === 'FAILED' || paymentStatus === 'EXPIRED') && existing.shippingStatus === 'MENUNGGU_PEMBAYARAN') {
      nextShipping = 'DIBATALKAN';
    }

    const rows = await sql`
      UPDATE orders
      SET
        payment_status = ${paymentStatus},
        shipping_status = ${nextShipping},
        doku_transaction_id = COALESCE(NULLIF(${dokuTransactionId || ''}, ''), doku_transaction_id),
        updated_at = NOW()
      WHERE order_number = ${orderNumber}
      RETURNING *
    `;

    const updated = mapOrder(rows[0]);

    // Deduct stock atomically once when order becomes PAID
    if (paymentStatus === 'PAID' && !existing.stockDeducted) {
      for (const item of existing.items) {
        await sql`
          UPDATE products
          SET stock = GREATEST(stock - ${Number(item.quantity)}, 0), updated_at = NOW()
          WHERE id = ${Number(item.productId)}
        `;
      }
      await sql`
        UPDATE orders
        SET stock_deducted = true
        WHERE order_number = ${orderNumber}
      `;
      updated.stockDeducted = true;
    }

    return updated;
  },

  async updateOrderByAdmin(orderNumber, { shippingStatus, paymentStatus }) {
    await this.ensureSchema();
    const sql = getSql();
    const existing = await this.getOrderByNumber(orderNumber);
    if (!existing) return null;

    const rows = await sql`
      UPDATE orders
      SET
        shipping_status = ${shippingStatus || existing.shippingStatus},
        payment_status = ${paymentStatus || existing.paymentStatus},
        updated_at = NOW()
      WHERE order_number = ${orderNumber}
      RETURNING *
    `;
    return mapOrder(rows[0]);
  },

  async getSettings() {
    await this.ensureSchema();
    const sql = getSql();
    const rows = await sql`SELECT * FROM store_settings WHERE id = 1 LIMIT 1`;
    if (rows.length === 0) {
      return DEFAULT_STORE_SETTINGS;
    }
    const r = rows[0];
    return {
      brandName: r.brand_name,
      businessName: r.business_name,
      address: r.address,
      email: r.email,
      whatsapp: r.whatsapp,
      tagline: r.tagline || DEFAULT_STORE_SETTINGS.tagline,
      description: r.description || DEFAULT_STORE_SETTINGS.description,
      operationalHours: r.operational_hours || DEFAULT_STORE_SETTINGS.operationalHours
    };
  },

  async updateSettings(data) {
    await this.ensureSchema();
    const sql = getSql();
    const current = await this.getSettings();

    await sql`
      INSERT INTO store_settings (id, brand_name, business_name, address, email, whatsapp, tagline, description, operational_hours, updated_at)
      VALUES (
        1,
        ${data.brandName ?? current.brandName},
        ${data.businessName ?? current.businessName},
        ${data.address ?? current.address},
        ${data.email ?? current.email},
        ${data.whatsapp ?? current.whatsapp},
        ${data.tagline ?? current.tagline},
        ${data.description ?? current.description},
        ${data.operationalHours ?? current.operationalHours},
        NOW()
      )
      ON CONFLICT (id) DO UPDATE SET
        brand_name = EXCLUDED.brand_name,
        business_name = EXCLUDED.business_name,
        address = EXCLUDED.address,
        email = EXCLUDED.email,
        whatsapp = EXCLUDED.whatsapp,
        tagline = EXCLUDED.tagline,
        description = EXCLUDED.description,
        operational_hours = EXCLUDED.operational_hours,
        updated_at = NOW()
    `;
    return this.getSettings();
  },

  async getAdminByEmail(email) {
    await this.ensureSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT id, name, email, password_hash, role, created_at
      FROM admins
      WHERE LOWER(email) = ${String(email).trim().toLowerCase()}
      LIMIT 1
    `;
    if (!rows[0]) return null;
    return {
      id: rows[0].id,
      name: rows[0].name,
      email: rows[0].email,
      passwordHash: rows[0].password_hash,
      role: rows[0].role,
      createdAt: rows[0].created_at
    };
  },

  async countAdmins() {
    await this.ensureSchema();
    const sql = getSql();
    const [{ count }] = await sql`SELECT COUNT(*)::int AS count FROM admins`;
    return Number(count);
  },

  async createAdmin({ name, email, passwordHash, role = 'admin' }) {
    await this.ensureSchema();
    const sql = getSql();
    const rows = await sql`
      INSERT INTO admins (name, email, password_hash, role)
      VALUES (${name}, ${email.trim().toLowerCase()}, ${passwordHash}, ${role})
      RETURNING id, name, email, role, created_at
    `;
    return rows[0];
  },

  async getDashboardStats() {
    await this.ensureSchema();
    const sql = getSql();
    const [{ totalProducts }] = await sql`SELECT COUNT(*)::int AS "totalProducts" FROM products`;
    const [orderAgg] = await sql`
      SELECT
        COUNT(*)::int AS "totalOrders",
        COUNT(*) FILTER (WHERE payment_status = 'PENDING')::int AS "pendingOrders",
        COUNT(*) FILTER (WHERE payment_status = 'PAID')::int AS "paidOrders",
        COALESCE(SUM(total_amount) FILTER (WHERE payment_status = 'PAID'), 0)::bigint AS "totalRevenue"
      FROM orders
    `;
    const recentOrders = await sql`
      SELECT id, order_number, customer_name, total_amount, payment_status, shipping_status, created_at
      FROM orders
      ORDER BY created_at DESC
      LIMIT 8
    `;

    return {
      totalProducts: Number(totalProducts),
      totalOrders: Number(orderAgg?.totalOrders || 0),
      pendingOrders: Number(orderAgg?.pendingOrders || 0),
      paidOrders: Number(orderAgg?.paidOrders || 0),
      totalRevenue: Number(orderAgg?.totalRevenue || 0),
      recentOrders: recentOrders.map((r) => ({
        id: r.id,
        orderNumber: r.order_number,
        customerName: r.customer_name,
        totalAmount: Number(r.total_amount),
        paymentStatus: r.payment_status,
        shippingStatus: r.shipping_status,
        createdAt: r.created_at
      }))
    };
  }
};
