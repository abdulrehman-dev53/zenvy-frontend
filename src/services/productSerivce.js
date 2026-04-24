import api from "./apiService";

// GET ALL PRODUCTS
export const getProducts = async () => {
  const res = await api.get("/products");
  return res.data.data;   // important
};

// GET SINGLE PRODUCT
export const getProductById = async (id) => {
  const res = await api.get(`/products/${id}`);
  return res.data.data;
};

// CREATE PRODUCT
export const createProduct = async (productData) => {
  const res = await api.post("/products", productData);
  return res.data;
};

// UPDATE PRODUCT
export const updateProduct = async (id, productData) => {
  const res = await api.put(`/products/${id}`, productData);
  return res.data;
};

// DELETE PRODUCT
export const deleteProduct = async (id) => {
  const res = await api.delete(`/products/${id}`);
  return res.data;
};

// ADD STOCK
export const addStock = async (id, quantity) => {
  const res = await api.put(`/products/${id}/add-stock`, quantity);
  return res.data;
};