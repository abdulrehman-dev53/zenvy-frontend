import api from "./apiService";

const BASE = "/products";

// ── PUBLIC ───────────────────────────────────────────────

export const getProducts = async (params = {}) => {
  const { data } = await api.get(BASE, { params });
  return data.data;
};

export const getProductById = async (id) => {
  const { data } = await api.get(`${BASE}/${id}`);
  return data.data;
};

// ── SELLER / ADMIN ────────────────────────────────────────

export const getMyProducts = async () => {
  const { data } = await api.get(`${BASE}/seller/my-products`);
  return data.data;
};

export const createProduct = async (payload) => {
  const { data } = await api.post(BASE, payload);
  return data.data;
};

export const updateProduct = async (id, payload) => {
  const { data } = await api.put(`${BASE}/${id}`, payload);
  return data.data;
};

export const deleteProduct = async (id) => {
  const { data } = await api.delete(`${BASE}/${id}`);
  return data;
};

export const addStock = async (id, quantity) => {
  const { data } = await api.put(`${BASE}/${id}/add-stock`, { quantity });
  return data.data;
};

export const toggleSale = async (id, salePrice) => {
  const { data } = await api.put(`${BASE}/${id}/toggle-sale`, { salePrice });
  return data.data;
};

// ── REVIEWS ───────────────────────────────────────────────

export const createReview = async (id, payload) => {
  const { data } = await api.post(`${BASE}/${id}/reviews`, payload);
  return data;
};

export const deleteReview = async (productId, reviewId) => {
  const { data } = await api.delete(`${BASE}/${productId}/reviews/${reviewId}`);
  return data;
};

// ── ADMIN ─────────────────────────────────────────────────

// Admin: sab sellers ke products
export const adminGetAllProducts = async () => {
  const { data } = await api.get(`${BASE}/admin/all-products`);
  return data.data;
};
