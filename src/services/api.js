async function request(url, options = {}) {
  const res = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok === false) {
    const err = new Error(data.error || `Terjadi kesalahan (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  // Public
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    });
    return request(`/api/products?${qs.toString()}`);
  },
  getProduct: (slug) => request(`/api/products/${encodeURIComponent(slug)}`),
  getSettings: () => request('/api/settings'),
  createPayment: (payload) =>
    request('/api/payment/create', { method: 'POST', body: JSON.stringify(payload) }),
  getOrderStatus: (orderNumber) =>
    request(`/api/orders/status?order=${encodeURIComponent(orderNumber)}`),

  // Admin Auth
  adminLogin: (payload) =>
    request('/api/admin/login', { method: 'POST', body: JSON.stringify(payload) }),
  adminLogout: () => request('/api/admin/logout', { method: 'POST' }),
  adminMe: () => request('/api/admin/me'),

  // Admin Data
  getDashboard: () => request('/api/admin/dashboard'),
  getAdminProducts: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    });
    return request(`/api/admin/products?${qs.toString()}`);
  },
  getAdminProduct: (id) => request(`/api/admin/products/${id}`),
  createProduct: (payload) =>
    request('/api/admin/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id, payload) =>
    request(`/api/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProduct: (id) => request(`/api/admin/products/${id}`, { method: 'DELETE' }),
  uploadImage: (fileDataUri) =>
    request('/api/admin/upload', { method: 'POST', body: JSON.stringify({ file: fileDataUri }) }),
  getAdminOrders: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    });
    return request(`/api/admin/orders?${qs.toString()}`);
  },
  updateOrder: (payload) =>
    request('/api/admin/orders', { method: 'PATCH', body: JSON.stringify(payload) }),
  getAdminSettings: () => request('/api/admin/settings'),
  updateAdminSettings: (payload) =>
    request('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) })
};
