// ============================================================
//  SellerDashboard.jsx  —  Zenvy  |  Seller Private Panel
// ============================================================
import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getMyProducts, adminGetAllProducts,
  createProduct, updateProduct, deleteProduct,
  addStock, toggleSale,
} from "../services/productService";
import { getSellerOrders } from "../services/orderService";
import { toast } from "react-toastify";

// ✅ Apna Cloudinary config yahan daalo
const CLOUDINARY_CLOUD_NAME = "dxnvj1dnr";       // e.g. "dxyz123abc"
const CLOUDINARY_UPLOAD_PRESET = "zenvy by us"; // e.g. "zenvy_unsigned"
const EMPTY_FORM = {
  name: "", description: "", price: "", category: "",
  image: "", countInStock: "", salePrice: "", isOnSale: false,
};
const CAT_ICONS = {
  electronics:"🖥️", clothing:"👕", food:"🍕",
  books:"📚", beauty:"💄", sports:"⚽", default:"📦",
};
const catIcon = (c = "") => CAT_ICONS[c?.toLowerCase()] || CAT_ICONS.default;
const formatPrice = (n) => `Rs. ${Number(n).toLocaleString()}`;

// ════════════════════════════════════════════════════════════
export default function SellerDashboard() {
  const { user, isLoggedIn, isSeller, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts]           = useState([]);
  const [orders, setOrders]               = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [loading, setLoading]             = useState(true);
  const [form, setForm]                   = useState(EMPTY_FORM);
  const [editId, setEditId]               = useState(null);
  const [showForm, setShowForm]           = useState(false);
  const [stockModal, setStockModal]       = useState(null);
  const [stockQty, setStockQty]           = useState("");
  const [saleModal, setSaleModal]         = useState(null);
  const [salePriceInput, setSalePriceInput] = useState("");
  const [submitting, setSubmitting]       = useState(false);
  const [activeTab, setActiveTab]         = useState("products");

  // ✅ Image upload states
  const [imageUploading, setImageUploading] = useState(false);
  const [imagePreview, setImagePreview]     = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isLoggedIn) { navigate("/login"); return; }
    if (!isSeller && !isAdmin) { navigate("/products"); return; }
    fetchProducts();
  }, [isLoggedIn]);

  useEffect(() => {
    if (activeTab === "orders") fetchOrders();
  }, [activeTab]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = isAdmin ? await adminGetAllProducts() : await getMyProducts();
      setProducts(data);
    } catch {
      toast.error("Failed to load products.");
    }
    setLoading(false);
  };

  const fetchOrders = async () => {
    setOrdersLoading(true);
    try {
      const res = await getSellerOrders();
      setOrders(res.data);
    } catch {
      toast.error("Failed to load orders.");
    }
    setOrdersLoading(false);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  // ✅ Cloudinary Image Upload Handler
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // File size check (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size 5MB se zyada nahi honi chahiye");
      return;
    }

    // Local preview dikhao
    const localUrl = URL.createObjectURL(file);
    setImagePreview(localUrl);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

    setImageUploading(true);
    try {
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: "POST", body: formData }
      );
      const data = await res.json();

      if (data.secure_url) {
        setForm((prev) => ({ ...prev, image: data.secure_url }));
        setImagePreview(data.secure_url);
        toast.success("Image upload ho gayi ✅");
      } else {
        throw new Error("Upload failed");
      }
    } catch {
      toast.error("Image upload fail ho gayi, dobara try karo");
      setImagePreview("");
    }
    setImageUploading(false);
  };

  // ✅ Image remove karo
  const handleRemoveImage = () => {
    setForm((prev) => ({ ...prev, image: "" }));
    setImagePreview("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleEdit = (p) => {
    setEditId(p._id);
    setForm({
      name: p.name || "", description: p.description || "",
      price: p.price || "", category: p.category || "",
      image: p.image || "", countInStock: p.countInStock || "",
      salePrice: p.salePrice || "", isOnSale: p.isOnSale || false,
    });
    setImagePreview(p.image || "");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancel = () => {
    setForm(EMPTY_FORM);
    setEditId(null);
    setShowForm(false);
    setImagePreview("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (imageUploading) { toast.warning("Image upload ho rahi hai, thoda wait karo..."); return; }
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        countInStock: Number(form.countInStock),
        salePrice: form.salePrice ? Number(form.salePrice) : null,
      };
      if (editId) { await updateProduct(editId, payload); toast.success("Product update ho gaya ✅"); }
      else        { await createProduct(payload);          toast.success("Product create ho gaya ✅"); }
      handleCancel();
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || "Kuch galat ho gaya");
    }
    setSubmitting(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Is product ko delete karna chahte ho?")) return;
    try {
      await deleteProduct(id);
      toast.success("Product delete ho gaya");
      fetchProducts();
    } catch { toast.error("Delete fail ho gaya"); }
  };

  const handleAddStock = async () => {
    if (!stockQty || Number(stockQty) <= 0) { toast.error("Sahi quantity daalo"); return; }
    try {
      await addStock(stockModal._id, Number(stockQty));
      toast.success("Stock add ho gaya ✅");
      setStockModal(null); setStockQty(""); fetchProducts();
    } catch { toast.error("Stock update fail ho gaya"); }
  };

  const handleToggleSale = async () => {
    try {
      await toggleSale(saleModal._id, Number(salePriceInput));
      toast.success("Sale update ho gayi ✅");
      setSaleModal(null); setSalePriceInput(""); fetchProducts();
    } catch { toast.error("Sale update fail ho gaya"); }
  };

  const handleRemoveSale = async (p) => {
    try {
      await toggleSale(p._id, 0);
      toast.success("Sale hata di"); fetchProducts();
    } catch { toast.error("Failed"); }
  };

  const totalProducts = products.length;
  const onSaleCount   = products.filter((p) => p.isOnSale).length;
  const outOfStock    = products.filter((p) => p.countInStock === 0).length;
  const totalSold     = products.reduce((s, p) => s + (p.soldCount || 0), 0);
  const totalOrders   = orders.length;
  const pendingOrders = orders.filter((o) => !o.isDelivered).length;
  const totalEarnings = orders.reduce((s, o) => s + (o.myTotal || 0), 0);

  return (
    <>
      <style>{CSS}</style>

      {/* Stock Modal */}
      {stockModal && (
        <div className="sd-modal-bg" onClick={() => setStockModal(null)}>
          <div className="sd-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="sd-modal-title">Add Stock</h3>
            <p className="sd-modal-sub"><b>{stockModal.name}</b> — Current: {stockModal.countInStock}</p>
            <input className="sd-modal-input" type="number" min="1"
              placeholder="Quantity to add" value={stockQty}
              onChange={(e) => setStockQty(e.target.value)} />
            <div className="sd-modal-actions">
              <button className="sd-btn-primary" onClick={handleAddStock}>Add Stock</button>
              <button className="sd-btn-ghost" onClick={() => setStockModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Sale Modal */}
      {saleModal && (
        <div className="sd-modal-bg" onClick={() => setSaleModal(null)}>
          <div className="sd-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="sd-modal-title">🔥 Set Sale Price</h3>
            <p className="sd-modal-sub">
              <b>{saleModal.name}</b> — Original: Rs. {Number(saleModal.price).toLocaleString()}
            </p>
            <input className="sd-modal-input" type="number" min="1"
              placeholder="Sale price (must be less than original)"
              value={salePriceInput} onChange={(e) => setSalePriceInput(e.target.value)} />
            <p className="sd-modal-hint">Enter 0 to remove sale</p>
            <div className="sd-modal-actions">
              <button className="sd-btn-primary" onClick={handleToggleSale}>Apply Sale</button>
              <button className="sd-btn-ghost" onClick={() => setSaleModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="sd-root">

        {/* Sidebar */}
        <aside className="sd-sidebar">
          <div className="sd-brand">
            <span className="sd-brand-z">Z</span>
            <span className="sd-brand-rest">envy</span>
          </div>
          <p className="sd-seller-name">
            {isAdmin ? "👑 Admin" : "🏪 Seller"}: {user?.name}
          </p>
          <nav className="sd-nav">
            <button className={`sd-nav-btn ${activeTab === "products" ? "active" : ""}`}
              onClick={() => setActiveTab("products")}>📦 Products</button>
            <button className={`sd-nav-btn ${activeTab === "orders" ? "active" : ""}`}
              onClick={() => setActiveTab("orders")}>🛒 My Orders</button>
            <button className={`sd-nav-btn ${activeTab === "analytics" ? "active" : ""}`}
              onClick={() => setActiveTab("analytics")}>📊 Analytics</button>
            <button className="sd-nav-btn" onClick={() => navigate("/products")}>🛍️ Store</button>
          </nav>
          <button className="sd-logout-btn" onClick={() => { logout(); navigate("/login"); }}>
            🚪 Logout
          </button>
        </aside>

        {/* Main */}
        <main className="sd-main">

          {/* Stats */}
          <div className="sd-stats">
            <div className="sd-stat-card">
              <span className="sd-stat-icon">📦</span>
              <div><p className="sd-stat-val">{totalProducts}</p><p className="sd-stat-label">Total Products</p></div>
            </div>
            <div className="sd-stat-card">
              <span className="sd-stat-icon">🛒</span>
              <div><p className="sd-stat-val">{totalSold}</p><p className="sd-stat-label">Total Sold</p></div>
            </div>
            <div className="sd-stat-card">
              <span className="sd-stat-icon">📋</span>
              <div><p className="sd-stat-val">{totalOrders}</p><p className="sd-stat-label">Total Orders</p></div>
            </div>
            <div className="sd-stat-card">
              <span className="sd-stat-icon">⏳</span>
              <div><p className="sd-stat-val">{pendingOrders}</p><p className="sd-stat-label">Pending Orders</p></div>
            </div>
            <div className="sd-stat-card">
              <span className="sd-stat-icon">💰</span>
              <div><p className="sd-stat-val">{formatPrice(totalEarnings)}</p><p className="sd-stat-label">My Earnings</p></div>
            </div>
            <div className="sd-stat-card">
              <span className="sd-stat-icon">🔥</span>
              <div><p className="sd-stat-val">{onSaleCount}</p><p className="sd-stat-label">On Sale</p></div>
            </div>
            <div className="sd-stat-card">
              <span className="sd-stat-icon">⚠️</span>
              <div><p className="sd-stat-val">{outOfStock}</p><p className="sd-stat-label">Out of Stock</p></div>
            </div>
          </div>

          {/* Products Tab */}
          {activeTab === "products" && (
            <>
              <div className="sd-toolbar">
                <h2 className="sd-section-title">
                  {isAdmin ? "All Products (All Sellers)" : "My Products"}
                </h2>
                <button className="sd-btn-primary"
                  onClick={() => { setShowForm(!showForm); setEditId(null); setForm(EMPTY_FORM); setImagePreview(""); }}>
                  {showForm ? "✕ Cancel" : "+ Add Product"}
                </button>
              </div>

              {showForm && (
                <div className="sd-form-card">
                  <h3 className="sd-form-title">{editId ? "✏️ Edit Product" : "➕ New Product"}</h3>
                  <form onSubmit={handleSubmit}>
                    <div className="sd-form-grid">
                      <div className="sd-field">
                        <label>Product Name *</label>
                        <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. iPhone 15 Pro" required />
                      </div>
                      <div className="sd-field">
                        <label>Category</label>
                        <select name="category" value={form.category} onChange={handleChange}>
                          <option value="">Select category</option>
                          <option value="electronics">🖥️ Electronics</option>
                          <option value="clothing">👕 Clothing</option>
                          <option value="food">🍕 Food</option>
                          <option value="books">📚 Books</option>
                          <option value="beauty">💄 Beauty</option>
                          <option value="sports">⚽ Sports</option>
                        </select>
                      </div>
                      <div className="sd-field">
                        <label>Price (Rs.) *</label>
                        <input name="price" type="number" min="0" value={form.price} onChange={handleChange} placeholder="e.g. 15000" required />
                      </div>
                      <div className="sd-field">
                        <label>Stock *</label>
                        <input name="countInStock" type="number" min="0" value={form.countInStock} onChange={handleChange} placeholder="e.g. 50" required />
                      </div>

                      {/* ✅ NEW: Cloudinary Image Upload Field */}
                      <div className="sd-field sd-field-full">
                        <label>Product Image</label>

                        {/* Image preview area */}
                        {imagePreview ? (
                          <div className="sd-img-preview-wrap">
                            <img src={imagePreview} alt="Preview" className="sd-img-preview" />
                            <div className="sd-img-preview-info">
                              {imageUploading ? (
                                <div className="sd-img-uploading">
                                  <div className="sd-img-spinner" />
                                  <span>Upload ho rahi hai...</span>
                                </div>
                              ) : (
                                <span className="sd-img-success">✅ Image ready hai</span>
                              )}
                              <button
                                type="button"
                                className="sd-img-remove-btn"
                                onClick={handleRemoveImage}
                              >
                                🗑️ Remove
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div
                            className="sd-img-upload-area"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            <div className="sd-img-upload-icon">📸</div>
                            <p className="sd-img-upload-text">Click karke image choose karo</p>
                            <p className="sd-img-upload-sub">PNG, JPG, WEBP — Max 5MB</p>
                          </div>
                        )}

                        {/* Hidden file input */}
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          style={{ display: "none" }}
                        />

                        {/* Change image button jab preview ho */}
                        {imagePreview && !imageUploading && (
                          <button
                            type="button"
                            className="sd-img-change-btn"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            🔄 Image Change Karo
                          </button>
                        )}
                      </div>
                      {/* ✅ END Image Upload */}

                      <div className="sd-field">
                        <label>Sale Price (optional)</label>
                        <input name="salePrice" type="number" min="0" value={form.salePrice} onChange={handleChange} placeholder="Leave empty = no sale" />
                      </div>
                      <div className="sd-field sd-field-full">
                        <label>Description *</label>
                        <textarea name="description" rows={3} value={form.description} onChange={handleChange} placeholder="Apne product ke baare mein likho..." required />
                      </div>
                      {form.salePrice > 0 && (
                        <div className="sd-field sd-field-checkbox">
                          <label>
                            <input type="checkbox" name="isOnSale" checked={form.isOnSale} onChange={handleChange} />
                            &nbsp; Activate Sale Now
                          </label>
                        </div>
                      )}
                    </div>
                    <div className="sd-form-actions">
                      <button type="submit" className="sd-btn-primary" disabled={submitting || imageUploading}>
                        {imageUploading ? "Image upload ho rahi hai..." : submitting ? "Saving..." : editId ? "Update" : "Create Product"}
                      </button>
                      <button type="button" className="sd-btn-ghost" onClick={handleCancel}>Cancel</button>
                    </div>
                  </form>
                </div>
              )}

              {loading ? (
                <div className="sd-loading"><div className="sd-loader" /><p>Loading...</p></div>
              ) : products.length === 0 ? (
                <div className="sd-empty"><div className="sd-empty-icon">📦</div><h3>No products yet</h3></div>
              ) : (
                <div className="sd-table-wrap">
                  <table className="sd-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        {isAdmin && <th>Seller</th>}
                        <th>Price</th>
                        <th>Sale</th>
                        <th>Stock</th>
                        <th>Sold</th>
                        <th>Rating</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((p) => (
                        <tr key={p._id}>
                          <td>
                            <div className="sd-prod-cell">
                              {/* ✅ Product image ya emoji icon */}
                              {p.image ? (
                                <img src={p.image} alt={p.name} className="sd-prod-thumb" />
                              ) : (
                                <span className="sd-prod-icon">{catIcon(p.category)}</span>
                              )}
                              <div>
                                <p className="sd-prod-name">{p.name}</p>
                                <p className="sd-prod-desc">{p.description?.slice(0, 35)}...</p>
                              </div>
                            </div>
                          </td>
                          {isAdmin && (
                            <td>
                              <span className={`sd-seller-tag ${p.addedByAdmin ? "official" : ""}`}>
                                {p.addedByAdmin ? "✅ Zenvy" : p.addedBy || p.user?.name || "—"}
                              </span>
                            </td>
                          )}
                          <td><span className="sd-price">Rs. {Number(p.price).toLocaleString()}</span></td>
                          <td>
                            {p.isOnSale ? (
                              <div className="sd-sale-cell">
                                <span className="sd-badge-sale">🔥 Rs. {Number(p.salePrice).toLocaleString()}</span>
                                <button className="sd-sale-remove" onClick={() => handleRemoveSale(p)}>✕</button>
                              </div>
                            ) : (
                              <button className="sd-btn-sale-set"
                                onClick={() => { setSaleModal(p); setSalePriceInput(""); }}>
                                Set Sale
                              </button>
                            )}
                          </td>
                          <td>
                            <div className="sd-stock-cell">
                              <span className={`sd-stock-badge ${p.countInStock === 0 ? "out" : ""}`}>
                                {p.countInStock}
                              </span>
                              <button className="sd-btn-stock"
                                onClick={() => { setStockModal(p); setStockQty(""); }}>
                                +Stock
                              </button>
                            </div>
                          </td>
                          <td>
                            <span className="sd-sold-badge">{p.soldCount || 0} sold</span>
                          </td>
                          <td>
                            <div className="sd-rating-cell">
                              <span className="sd-rating-stars">
                                {"★".repeat(Math.round(p.rating || 0))}{"☆".repeat(5 - Math.round(p.rating || 0))}
                              </span>
                              <span className="sd-rating-num">
                                {p.rating ? Number(p.rating).toFixed(1) : "—"}
                                {p.numReviews > 0 && <span className="sd-rating-count"> ({p.numReviews})</span>}
                              </span>
                            </div>
                          </td>
                          <td>
                            <div className="sd-action-btns">
                              <button className="sd-btn-edit" onClick={() => handleEdit(p)}>✏️ Edit</button>
                              <button className="sd-btn-delete" onClick={() => handleDelete(p._id)}>🗑️ Delete</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {/* Orders Tab */}
          {activeTab === "orders" && (
            <div>
              <h2 className="sd-section-title">🛒 My Orders</h2>
              {ordersLoading ? (
                <div className="sd-loading"><div className="sd-loader" /><p>Loading orders...</p></div>
              ) : orders.length === 0 ? (
                <div className="sd-empty">
                  <div className="sd-empty-icon">📋</div>
                  <h3>No orders yet</h3>
                  <p style={{ color: "#64748B", fontSize: ".85rem", marginTop: 8 }}>
                    Jab koi tumhari product order karega, yahan dikhega!
                  </p>
                </div>
              ) : (
                <div className="sd-orders-list">
                  {orders.map((order) => (
                    <div key={order._id} className="sd-order-card">
                      <div className="sd-order-head">
                        <div>
                          <span className="sd-order-id">Order #{order._id.slice(-8).toUpperCase()}</span>
                          <span className="sd-order-date">
                            {new Date(order.createdAt).toLocaleDateString("en-PK", {
                              day: "numeric", month: "long", year: "numeric",
                            })}
                          </span>
                        </div>
                        <span className={`sd-order-badge ${order.isDelivered ? "delivered" : "pending"}`}>
                          {order.isDelivered ? "✅ Delivered" : "⏳ Pending"}
                        </span>
                      </div>
                      <div className="sd-order-buyer">
                        <span>👤 Buyer:</span>
                        <b>{order.buyer?.name || "—"}</b>
                        <span style={{ color: "#94a3b8" }}>{order.buyer?.email}</span>
                      </div>
                      <div className="sd-order-address">
                        📍 {order.shippingAddress?.fullName}, {order.shippingAddress?.address}, {order.shippingAddress?.city} — {order.shippingAddress?.phone}
                      </div>
                      <div className="sd-order-items">
                        {order.orderItems.map((item, i) => (
                          <div key={i} className="sd-order-item">
                            <div className="sd-order-item-img">
                              {item.image ? <img src={item.image} alt={item.name} /> : <span>📦</span>}
                            </div>
                            <div className="sd-order-item-info">
                              <p className="sd-order-item-name">{item.name}</p>
                              <p className="sd-order-item-qty">Qty: {item.quantity}</p>
                            </div>
                            <div className="sd-order-item-price">{formatPrice(item.price * item.quantity)}</div>
                          </div>
                        ))}
                      </div>
                      <div className="sd-order-foot">
                        <span style={{ color: "#64748B", fontSize: ".85rem" }}>My Earnings from this order</span>
                        <span className="sd-order-total">{formatPrice(order.myTotal)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === "analytics" && (
            <div className="sd-analytics">
              <h2 className="sd-section-title">📊 Product Analytics</h2>
              <div className="sd-analytics-grid">
                {products.map((p) => {
                  const totalUnits = (p.soldCount || 0) + p.countInStock;
                  const soldPct = totalUnits > 0 ? Math.round(((p.soldCount || 0) / totalUnits) * 100) : 0;
                  return (
                    <div key={p._id} className="sd-analytics-card">
                      <span className="sd-analytics-icon">{catIcon(p.category)}</span>
                      <div className="sd-analytics-info">
                        <p className="sd-analytics-name">{p.name}</p>
                        {isAdmin && (
                          <p className="sd-analytics-seller">
                            Seller: {p.addedByAdmin ? "Zenvy Official" : p.addedBy || "—"}
                          </p>
                        )}
                        <div className="sd-analytics-row">
                          <span className="sd-analytics-stat">🛒 <b>{p.soldCount || 0}</b> sold</span>
                          <span className="sd-analytics-stat">📦 <b>{p.countInStock}</b> remaining</span>
                          <span className="sd-analytics-stat">
                            ⭐ <b>{p.rating ? Number(p.rating).toFixed(1) : "—"}</b>
                            {p.numReviews > 0 && ` (${p.numReviews} reviews)`}
                          </span>
                          {p.isOnSale && (
                            <span className="sd-analytics-sale">🔥 Sale: Rs. {Number(p.salePrice).toLocaleString()}</span>
                          )}
                        </div>
                        <div className="sd-stock-bar-wrap">
                          <div className="sd-stock-bar sd-sold-bar" style={{ width: `${soldPct}%` }} />
                          <div className="sd-stock-bar sd-remain-bar" style={{ width: `${100 - soldPct}%` }} />
                        </div>
                        <p className="sd-bar-legend">
                          <span className="sold-dot">■</span> {soldPct}% sold &nbsp;
                          <span className="remain-dot">■</span> {100 - soldPct}% remaining
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </main>
      </div>
    </>
  );
}

// ════════════════════════════════════════════════════════════
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&display=swap');

*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}

.sd-root{
  display:flex;
  min-height:100vh;
  background:#FFFFFF;
  font-family:'Inter',sans-serif;
  color:#0F172A;
}

.sd-sidebar{
  width:240px;flex-shrink:0;background:#F8FAFC;border-right:1px solid #E5E7EB;
  display:flex;flex-direction:column;padding:1.5rem 1rem;position:sticky;top:0;height:100vh;
}

.sd-brand{font-size:1.4rem;font-weight:600;color:#0EA5E9;margin-bottom:1rem;}
.sd-seller-name{font-size:.8rem;color:#64748B;margin-bottom:1.5rem;padding-bottom:1rem;border-bottom:1px solid #E5E7EB;}

.sd-nav{display:flex;flex-direction:column;gap:.4rem;flex:1;}
.sd-nav-btn{background:none;border:none;color:#64748B;font-size:.85rem;font-weight:500;padding:.65rem .9rem;border-radius:8px;cursor:pointer;text-align:left;}
.sd-nav-btn:hover{background:#F1F5F9;color:#0F172A;}
.sd-nav-btn.active{background:#E0F2FE;color:#0EA5E9;font-weight:600;}

.sd-logout-btn{background:#FEE2E2;border:1px solid #FCA5A5;color:#DC2626;font-size:.8rem;font-weight:600;padding:.6rem 1rem;border-radius:8px;cursor:pointer;}
.sd-logout-btn:hover{background:#FECACA;}

.sd-main{flex:1;padding:2rem;}

.sd-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:1rem;margin-bottom:2rem;}
.sd-stat-card{background:#FFFFFF;border:1px solid #E5E7EB;border-radius:12px;padding:1rem;display:flex;align-items:center;gap:.8rem;}
.sd-stat-val{font-size:1.1rem;font-weight:600;}
.sd-stat-label{font-size:.72rem;color:#64748B;}

.sd-btn-primary{background:#0EA5E9;color:#FFFFFF;font-size:.8rem;font-weight:600;padding:.6rem 1.2rem;border:none;border-radius:8px;cursor:pointer;}
.sd-btn-primary:hover{background:#0284C7;}
.sd-btn-primary:disabled{background:#93C5FD;cursor:not-allowed;}
.sd-btn-ghost{background:#F1F5F9;color:#475569;font-size:.8rem;padding:.6rem 1.2rem;border:1px solid #E5E7EB;border-radius:8px;cursor:pointer;}

.sd-form-card{background:#FFFFFF;border:1px solid #E5E7EB;border-radius:12px;padding:1.5rem;margin-bottom:2rem;}
.sd-form-title{font-size:1rem;font-weight:600;margin-bottom:1.2rem;color:#0F172A;}
.sd-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:1rem;}
.sd-field{display:flex;flex-direction:column;gap:.4rem;}
.sd-field label{font-size:.78rem;font-weight:500;color:#475569;}
.sd-field input,.sd-field select,.sd-field textarea{background:#F9FAFB;border:1px solid #E5E7EB;border-radius:8px;padding:.65rem .8rem;color:#0F172A;font-size:.85rem;outline:none;width:100%;}
.sd-field input:focus,.sd-field select:focus,.sd-field textarea:focus{border-color:#0EA5E9;background:#FFFFFF;}
.sd-field-full{grid-column:1/-1;}
.sd-field-checkbox{grid-column:1/-1;}
.sd-form-actions{display:flex;gap:.8rem;margin-top:1.2rem;}

/* ✅ IMAGE UPLOAD STYLES */
.sd-img-upload-area{
  border:2px dashed #CBD5E1;border-radius:10px;padding:2rem 1rem;
  text-align:center;cursor:pointer;transition:all .2s;background:#F9FAFB;
}
.sd-img-upload-area:hover{border-color:#0EA5E9;background:#F0F9FF;}
.sd-img-upload-icon{font-size:2rem;margin-bottom:.5rem;}
.sd-img-upload-text{font-size:.85rem;font-weight:500;color:#475569;margin-bottom:.25rem;}
.sd-img-upload-sub{font-size:.75rem;color:#94A3B8;}

.sd-img-preview-wrap{
  display:flex;align-items:center;gap:1rem;
  background:#F0F9FF;border:1px solid #BAE6FD;border-radius:10px;padding:.8rem;
}
.sd-img-preview{
  width:72px;height:72px;object-fit:cover;border-radius:8px;
  border:1px solid #E5E7EB;flex-shrink:0;
}
.sd-img-preview-info{display:flex;flex-direction:column;gap:.5rem;}
.sd-img-uploading{display:flex;align-items:center;gap:.5rem;font-size:.8rem;color:#0EA5E9;}
.sd-img-spinner{width:16px;height:16px;border:2px solid #E5E7EB;border-top-color:#0EA5E9;border-radius:50%;animation:spin .8s linear infinite;}
.sd-img-success{font-size:.8rem;color:#16A34A;font-weight:500;}
.sd-img-remove-btn{
  background:#FEE2E2;color:#DC2626;border:none;font-size:.75rem;
  padding:3px 10px;border-radius:6px;cursor:pointer;width:fit-content;
}
.sd-img-remove-btn:hover{background:#FECACA;}
.sd-img-change-btn{
  margin-top:.6rem;background:#F1F5F9;color:#475569;border:1px solid #E5E7EB;
  font-size:.78rem;padding:.4rem .9rem;border-radius:6px;cursor:pointer;
}
.sd-img-change-btn:hover{background:#E2E8F0;}

/* TABLE */
.sd-table-wrap{background:#FFFFFF;border:1px solid #E5E7EB;border-radius:12px;overflow:auto;}
.sd-table{width:100%;border-collapse:collapse;font-size:.85rem;}
.sd-table th{padding:.8rem;text-align:left;font-size:.7rem;color:#64748B;border-bottom:1px solid #E5E7EB;}
.sd-table td{padding:.8rem;border-bottom:1px solid #F1F5F9;}
.sd-table tr:hover td{background:#F9FAFB;}

.sd-prod-cell{display:flex;align-items:center;gap:.6rem;}
.sd-prod-icon{font-size:1.4rem;}
.sd-prod-thumb{width:36px;height:36px;border-radius:6px;object-fit:cover;border:1px solid #E5E7EB;flex-shrink:0;}
.sd-prod-name{font-size:.85rem;font-weight:600;color:#0F172A;margin-bottom:2px;}
.sd-prod-desc{font-size:.72rem;color:#94A3B8;}

.sd-seller-tag{font-size:.75rem;background:#F1F5F9;color:#475569;padding:2px 8px;border-radius:20px;}
.sd-seller-tag.official{background:#F0FDF4;color:#16A34A;}

.sd-price{font-weight:600;color:#0EA5E9;}
.sd-badge-sale{background:#E0F2FE;color:#0EA5E9;font-size:.7rem;padding:2px 6px;border-radius:6px;}
.sd-sale-cell{display:flex;align-items:center;gap:.4rem;}
.sd-sale-remove{background:none;border:none;color:#DC2626;cursor:pointer;font-size:.8rem;}
.sd-btn-sale-set{background:#FFF7ED;color:#EA580C;border:1px solid #FED7AA;font-size:.72rem;padding:3px 8px;border-radius:6px;cursor:pointer;}

.sd-stock-cell{display:flex;align-items:center;gap:.4rem;}
.sd-stock-badge{background:#DCFCE7;color:#16A34A;font-size:.75rem;padding:2px 8px;border-radius:20px;}
.sd-stock-badge.out{background:#FEE2E2;color:#DC2626;}
.sd-btn-stock{background:#E0F2FE;color:#0EA5E9;border:none;font-size:.72rem;padding:3px 8px;border-radius:6px;cursor:pointer;}

.sd-sold-badge{background:#F5F3FF;color:#7C3AED;font-size:.75rem;padding:2px 8px;border-radius:20px;}

.sd-rating-cell{display:flex;flex-direction:column;gap:2px;}
.sd-rating-stars{color:#FBBF24;font-size:.75rem;letter-spacing:1px;}
.sd-rating-num{font-size:.75rem;color:#64748B;}
.sd-rating-count{color:#94A3B8;}

.sd-action-btns{display:flex;gap:.4rem;}
.sd-btn-edit{background:#E0E7FF;color:#4F46E5;font-size:.75rem;padding:4px 10px;border-radius:6px;border:none;cursor:pointer;}
.sd-btn-delete{background:#FEE2E2;color:#DC2626;font-size:.75rem;padding:4px 10px;border-radius:6px;border:none;cursor:pointer;}

/* MODAL */
.sd-modal-bg{position:fixed;inset:0;background:rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;z-index:999;}
.sd-modal{background:#FFFFFF;border-radius:12px;padding:1.5rem;width:100%;max-width:420px;}
.sd-modal-title{font-size:1rem;font-weight:600;margin-bottom:.5rem;}
.sd-modal-sub{font-size:.85rem;color:#64748B;margin-bottom:1rem;}
.sd-modal-input{width:100%;background:#F9FAFB;border:1px solid #E5E7EB;border-radius:8px;padding:.7rem;font-size:.85rem;outline:none;margin-bottom:.5rem;}
.sd-modal-hint{font-size:.75rem;color:#94A3B8;margin-bottom:1rem;}
.sd-modal-actions{display:flex;gap:.8rem;}

/* LOADER */
.sd-loading{display:flex;align-items:center;justify-content:center;padding:3rem;gap:1rem;color:#64748B;}
.sd-loader{width:28px;height:28px;border:3px solid #E5E7EB;border-top-color:#0EA5E9;border-radius:50%;animation:spin .8s linear infinite;}
@keyframes spin{to{transform:rotate(360deg);}}

.sd-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:4rem 2rem;color:#64748B;text-align:center;gap:.5rem;}
.sd-empty-icon{font-size:3rem;opacity:.4;}

.sd-toolbar{display:flex;align-items:center;justify-content:space-between;margin-bottom:1.5rem;}
.sd-section-title{font-size:1.1rem;font-weight:600;margin-bottom:1.5rem;}

/* ORDERS */
.sd-orders-list{display:flex;flex-direction:column;gap:16px;}
.sd-order-card{background:#FFFFFF;border:1px solid #E5E7EB;border-radius:12px;overflow:hidden;}
.sd-order-head{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;background:#F8FAFC;border-bottom:1px solid #E5E7EB;flex-wrap:wrap;gap:8px;}
.sd-order-id{font-size:.85rem;font-weight:700;color:#0F172A;display:block;margin-bottom:2px;}
.sd-order-date{font-size:.75rem;color:#94A3B8;}
.sd-order-badge{font-size:.75rem;font-weight:700;padding:3px 12px;border-radius:99px;}
.sd-order-badge.pending{background:#FEF9C3;color:#854D0E;}
.sd-order-badge.delivered{background:#F0FDF4;color:#16A34A;}
.sd-order-buyer{padding:10px 18px;font-size:.82rem;color:#64748B;display:flex;align-items:center;gap:8px;border-bottom:1px solid #F1F5F9;}
.sd-order-address{padding:8px 18px;font-size:.8rem;color:#64748B;border-bottom:1px solid #F1F5F9;}
.sd-order-items{padding:12px 18px;display:flex;flex-direction:column;gap:10px;}
.sd-order-item{display:flex;align-items:center;gap:12px;}
.sd-order-item-img{width:44px;height:44px;border-radius:8px;overflow:hidden;background:#F1F5F9;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:18px;border:1px solid #E5E7EB;}
.sd-order-item-img img{width:100%;height:100%;object-fit:cover;}
.sd-order-item-info{flex:1;min-width:0;}
.sd-order-item-name{font-size:.85rem;font-weight:600;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:0 0 2px;}
.sd-order-item-qty{font-size:.75rem;color:#94A3B8;margin:0;}
.sd-order-item-price{font-size:.85rem;font-weight:700;color:#0EA5E9;white-space:nowrap;}
.sd-order-foot{display:flex;align-items:center;justify-content:space-between;padding:12px 18px;border-top:1px solid #E5E7EB;background:#F8FAFC;}
.sd-order-total{font-size:1rem;font-weight:700;color:#0F172A;}

/* ANALYTICS */
.sd-analytics-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:1rem;}
.sd-analytics-card{background:#FFFFFF;border:1px solid #E5E7EB;border-radius:12px;padding:1rem;display:flex;gap:.8rem;}
.sd-analytics-icon{font-size:1.8rem;}
.sd-analytics-info{flex:1;}
.sd-analytics-name{font-size:.9rem;font-weight:600;margin-bottom:4px;}
.sd-analytics-seller{font-size:.75rem;color:#94A3B8;margin-bottom:6px;}
.sd-analytics-row{display:flex;flex-wrap:wrap;gap:.5rem;margin-bottom:.6rem;}
.sd-analytics-stat{font-size:.78rem;color:#64748B;}
.sd-analytics-sale{font-size:.78rem;color:#0EA5E9;}

.sd-stock-bar-wrap{display:flex;height:6px;border-radius:99px;overflow:hidden;background:#F1F5F9;margin-bottom:.4rem;}
.sd-stock-bar{height:100%;transition:width .3s;}
.sd-sold-bar{background:#0EA5E9;}
.sd-remain-bar{background:#DCFCE7;}
.sd-bar-legend{font-size:.72rem;color:#94A3B8;}
.sold-dot{color:#0EA5E9;}
.remain-dot{color:#16A34A;}

@media(max-width:768px){
  .sd-root{flex-direction:column;}
  .sd-sidebar{width:100%;height:auto;position:relative;}
  .sd-main{padding:1rem;}
  .sd-form-grid{grid-template-columns:1fr;}
}
`;
