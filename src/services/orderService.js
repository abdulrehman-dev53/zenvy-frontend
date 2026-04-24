import api from "./apiService.js";

// Create order
export const createOrder = async (orderData) => {
  const { data } = await api.post("/orders", orderData);
  return data;
};

// Get my orders (buyer)
export const getMyOrders = async () => {
  const { data } = await api.get("/orders/myorders");
  return data;
};

// Get single order (confirmation page)
export const getOrderById = async (orderId) => {
  const { data } = await api.get(`/orders/${orderId}`);
  return data;
};

// Get seller orders (seller dashboard)
export const getSellerOrders = async () => {
  const { data } = await api.get("/orders/seller/myorders");
  return data;
};