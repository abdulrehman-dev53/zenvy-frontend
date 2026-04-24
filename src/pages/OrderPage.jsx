import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getOrderById } from "../services/orderService";
import { formatPrice } from "../services/cartService";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@400;500;600&display=swap');

  :root {
    --c-bg: #f7f6f3;
    --c-white: #ffffff;
    --c-dark: #18181b;
    --c-accent: #d4460f;
    --c-accent-soft: #fdf0eb;
    --c-muted: #a1a1aa;
    --c-border: #e4e4e7;
    --c-success: #16a34a;
    --c-success-soft: #f0fdf4;
    --radius: 14px;
    --shadow-sm: 0 2px 8px rgba(0,0,0,0.06);
  }

  * { box-sizing: border-box; }

  .ord-page {
    min-height: 100vh;
    background: var(--c-bg);
    padding: 48px 24px 80px;
    font-family: 'DM Sans', sans-serif;
  }
  .ord-inner {
    max-width: 720px; margin: 0 auto;
  }

  /* SUCCESS BANNER */
  .ord-success-banner {
    background: var(--c-success-soft);
    border: 1.5px solid #bbf7d0;
    border-radius: var(--radius);
    padding: 28px 32px;
    display: flex; align-items: center; gap: 18px;
    margin-bottom: 28px;
  }
  .ord-success-icon {
    width: 56px; height: 56px;
    background: var(--c-success);
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 26px; flex-shrink: 0;
  }
  .ord-success-text h1 {
    font-family: 'Syne', sans-serif;
    font-size: 22px; font-weight: 800;
    color: var(--c-dark); margin: 0 0 4px;
  }
  .ord-success-text p {
    font-size: 13px; color: var(--c-muted); margin: 0;
  }
  .ord-success-text span {
    font-weight: 600; color: var(--c-dark);
  }

  /* CARD */
  .ord-card {
    background: var(--c-white);
    border-radius: var(--radius);
    border: 1px solid var(--c-border);
    padding: 24px;
    margin-bottom: 16px;
    box-shadow: var(--shadow-sm);
  }
  .ord-card h2 {
    font-family: 'Syne', sans-serif;
    font-size: 16px; font-weight: 800;
    color: var(--c-dark); margin: 0 0 18px;
    display: flex; align-items: center; gap: 8px;
  }

  /* ITEMS */
  .ord-items { display: flex; flex-direction: column; gap: 12px; }
  .ord-item {
    display: flex; align-items: center; gap: 14px;
    padding: 12px;
    background: var(--c-bg);
    border-radius: 10px;
    border: 1px solid var(--c-border);
  }
  .ord-item-img {
    width: 56px; height: 56px;
    border-radius: 8px; overflow: hidden;
    background: var(--c-border); flex-shrink: 0;
  }
  .ord-item-img img { width: 100%; height: 100%; object-fit: cover; }
  .ord-item-ph {
    width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: center; font-size: 22px;
  }
  .ord-item-info { flex: 1; min-width: 0; }
  .ord-item-name {
    font-size: 14px; font-weight: 600; color: var(--c-dark);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    margin: 0 0 3px;
  }
  .ord-item-qty { font-size: 12px; color: var(--c-muted); margin: 0; }
  .ord-item-price {
    font-size: 14px; font-weight: 700; color: var(--c-accent);
    white-space: nowrap;
  }

  /* INFO ROWS */
  .ord-info-rows { display: flex; flex-direction: column; gap: 10px; }
  .ord-info-row {
    display: flex; justify-content: space-between; align-items: center;
    font-size: 14px;
  }
  .ord-info-label { color: var(--c-muted); }
  .ord-info-val { font-weight: 600; color: var(--c-dark); text-align: right; }

  /* BADGE */
  .ord-badge {
    display: inline-flex; align-items: center; gap: 5px;
    font-size: 12px; font-weight: 700;
    padding: 3px 10px; border-radius: 99px;
  }
  .ord-badge-cod {
    background: #fef9c3; color: #854d0e;
  }
  .ord-badge-pending {
    background: #fef9c3; color: #854d0e;
  }
  .ord-badge-delivered {
    background: var(--c-success-soft); color: var(--c-success);
  }

  /* DIVIDER */
  .ord-divider { height: 1px; background: var(--c-border); margin: 14px 0; }

  /* TOTAL */
  .ord-total-row {
    display: flex; justify-content: space-between; align-items: baseline;
  }
  .ord-total-label { font-size: 15px; font-weight: 600; color: var(--c-dark); }
  .ord-total-amt {
    font-family: 'Syne', sans-serif;
    font-size: 26px; font-weight: 800; color: var(--c-dark);
  }

  /* BUTTONS */
  .ord-actions {
    display: flex; gap: 12px; margin-top: 8px;
  }
  .ord-btn {
    flex: 1; padding: 13px;
    border-radius: 11px; border: none;
    font-family: 'DM Sans', sans-serif;
    font-size: 14px; font-weight: 700;
    cursor: pointer; transition: all 0.2s;
  }
  .ord-btn-primary { background: var(--c-dark); color: #fff; }
  .ord-btn-primary:hover {
    background: var(--c-accent);
    transform: translateY(-1px);
    box-shadow: 0 8px 24px rgba(212,70,15,0.28);
  }
  .ord-btn-outline {
    background: transparent;
    border: 1.5px solid var(--c-border);
    color: var(--c-muted);
  }
  .ord-btn-outline:hover {
    border-color: var(--c-dark); color: var(--c-dark);
  }

  /* LOADING */
  .ord-loading {
    display: flex; align-items: center; justify-content: center;
    min-height: 60vh; flex-direction: column; gap: 14px;
    color: var(--c-muted); font-size: 15px;
  }
  .ord-spinner {
    width: 36px; height: 36px;
    border: 3px solid var(--c-border);
    border-top-color: var(--c-dark);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* ERROR */
  .ord-error {
    text-align: center; padding: 60px 20px;
    color: var(--c-muted);
  }
  .ord-error h2 {
    font-family: 'Syne', sans-serif;
    font-size: 22px; color: var(--c-dark); margin-bottom: 8px;
  }
`;

const OrderPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await getOrderById(id);
        setOrder(res.data);
      } catch (err) {
        setError(err.response?.data?.message || "Order not found");
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <>
        <style>{styles}</style>
        <div className="ord-page">
          <div className="ord-loading">
            <div className="ord-spinner" />
            <span>Loading your order...</span>
          </div>
        </div>
      </>
    );
  }

  if (error || !order) {
    return (
      <>
        <style>{styles}</style>
        <div className="ord-page">
          <div className="ord-error">
            <h2>⚠️ {error || "Order not found"}</h2>
            <p>Koi masla ho gaya. Dobara try karo.</p>
            <button
              className="ord-btn ord-btn-primary"
              style={{ marginTop: 20, width: "auto", padding: "12px 28px" }}
              onClick={() => navigate("/products")}
            >
              Browse Products
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{styles}</style>
      <div className="ord-page">
        <div className="ord-inner">

          {/* ✅ Success Banner */}
          <div className="ord-success-banner">
            <div className="ord-success-icon">✓</div>
            <div className="ord-success-text">
              <h1>Order Placed Successfully!</h1>
              <p>Order ID: <span>#{order._id.slice(-8).toUpperCase()}</span></p>
            </div>
          </div>

          {/* 📦 Order Items */}
          <div className="ord-card">
            <h2>📦 Items Ordered</h2>
            <div className="ord-items">
              {order.orderItems.map((item, i) => (
                <div key={i} className="ord-item">
                  <div className="ord-item-img">
                    {item.image
                      ? <img src={item.image} alt={item.name} />
                      : <div className="ord-item-ph">📦</div>}
                  </div>
                  <div className="ord-item-info">
                    <p className="ord-item-name">{item.name}</p>
                    <p className="ord-item-qty">Qty: {item.quantity}</p>
                  </div>
                  <div className="ord-item-price">
                    {formatPrice(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            <div className="ord-divider" />

            <div className="ord-total-row">
              <span className="ord-total-label">Total</span>
              <span className="ord-total-amt">{formatPrice(order.totalPrice)}</span>
            </div>
          </div>

          {/* 📍 Shipping Address */}
          <div className="ord-card">
            <h2>📍 Shipping Address</h2>
            <div className="ord-info-rows">
              <div className="ord-info-row">
                <span className="ord-info-label">Name</span>
                <span className="ord-info-val">{order.shippingAddress.fullName}</span>
              </div>
              <div className="ord-info-row">
                <span className="ord-info-label">Address</span>
                <span className="ord-info-val">{order.shippingAddress.address}</span>
              </div>
              <div className="ord-info-row">
                <span className="ord-info-label">City</span>
                <span className="ord-info-val">{order.shippingAddress.city}</span>
              </div>
              <div className="ord-info-row">
                <span className="ord-info-label">Phone</span>
                <span className="ord-info-val">{order.shippingAddress.phone}</span>
              </div>
            </div>
          </div>

          {/* 💳 Payment & Status */}
          <div className="ord-card">
            <h2>💳 Payment & Status</h2>
            <div className="ord-info-rows">
              <div className="ord-info-row">
                <span className="ord-info-label">Payment Method</span>
                <span className={`ord-badge ord-badge-cod`}>
                  {order.paymentMethod === "COD" ? "🏠 Cash on Delivery" : "💳 Online"}
                </span>
              </div>
              <div className="ord-info-row">
                <span className="ord-info-label">Delivery Status</span>
                <span className={`ord-badge ${order.isDelivered ? "ord-badge-delivered" : "ord-badge-pending"}`}>
                  {order.isDelivered ? "✅ Delivered" : "⏳ Pending"}
                </span>
              </div>
              <div className="ord-info-row">
                <span className="ord-info-label">Order Date</span>
                <span className="ord-info-val">
                  {new Date(order.createdAt).toLocaleDateString("en-PK", {
                    day: "numeric", month: "long", year: "numeric"
                  })}
                </span>
              </div>
            </div>
          </div>

          {/* ACTIONS */}
          <div className="ord-actions">
            <button className="ord-btn ord-btn-outline" onClick={() => navigate("/products")}>
              Continue Shopping
            </button>
            <button className="ord-btn ord-btn-primary" onClick={() => navigate("/myorders")}>
              My Orders →
            </button>
          </div>

        </div>
      </div>
    </>
  );
};

export default OrderPage;