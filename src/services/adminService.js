import api from "./apiService";

// ================= USERS =================

export const getAllUsers = async () => {
  const res = await api.get("/admin/users");
  return res.data;
};

export const blockUser = async (id) => {
  const res = await api.put(`/admin/user/${id}/block`);
  return res.data;
};

export const unblockUser = async (id) => {
  const res = await api.put(`/admin/user/${id}/unblock`);
  return res.data;
};

// ================= SELLERS =================

export const getPendingSellers = async () => {
  const res = await api.get("/admin/sellers/pending");
  return res.data;
};

export const approveSeller = async (id) => {
  const res = await api.put(`/admin/seller/${id}/approve`);
  return res.data;
};

export const blockSeller = async (id) => {
  const res = await api.put(`/admin/seller/${id}/block`);
  return res.data;
};


// ================= PRODUCTS =================

export const getAllProducts = async () => {
  const res = await api.get("/admin/products");
  return res.data;
};

export const updateProduct = async (id, data) => {
  const res = await api.put(`/admin/product/${id}`, data);
  return res.data;
};

export const deleteProduct = async (id) => {
  const res = await api.delete(`/admin/product/${id}`);
  return res.data;
};


// ================= ORDERS =================

export const getAllOrders = async () => {
  const res = await api.get("/admin/orders");
  return res.data;
};

export const updateOrderStatus = async (id, status) => {
  const res = await api.put(`/admin/order/${id}/status`, { status });
  return res.data;
};


// ================= STATS =================

export const getAdminStats = async () => {
  const res = await api.get("/admin/stats");
  return res.data;
};
