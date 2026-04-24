import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMyOrders } from "../services/orderService";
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

  .mo-page {
    min-height: 100vh;
    background: var(--c-bg);
    padding: 48px 24px 80px;
    font-family: 'DM Sans', sans-serif;
  }
  .mo-inner { max-width: 800px; margin: 0 auto; }

  .mo-title {
    font-family: 'Syne', sans-serif;
    font-size: 32px; font-weight: 800;
    color: var(--c-dark); margin: 0 0 28px;
    letter-spacing: -0.5px;
  }

  /* ORDER CARD */
  .mo-card {
    background: var(--c-white);
    border-radius: var(--radius);
    border: 1px solid var(--c-border);
    margin-bottom: 16px;
    box-shadow: var(--shadow-sm);
    overflow: hidden;
    transition: box-shadow 0.2s;
  }
  .mo-card:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.1); }

  /* CARD HEADER */
  .mo-card-head {
    display: flex; align-items: center;
    justify-content: space-between; flex-wrap: wrap; gap: 10px;
    padding: 16px 20px;
    background: var(--c-bg);
    border-bottom: 1px solid var(--c-border);
  }
  .mo-card-head-left { display: flex; flex-direction: column; gap: 3px; }
  .mo-order-id {
    font-family: 'Syne', sans-serif;
    font-size: 14px; font-weight: 800; color: var(--c-dark);
  }
  .mo-order-date { font-size: 12px; color: var(--c-muted); }

  /* BADGES */
  .mo-badges { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .mo-badge {
    font-size: 11px; font-weight: 700;
    padding: 3px 10px; border-radius: 99px;
    display: inline-flex; align-items: center; gap: 4px;
  }
  .mo-badge-pending { background: #fef9c3; color: #854d0e; }
  .mo-badge-delivered { background: var(--c-success-soft); color: var(--c-success); }
  .mo-badge-cod { background: #f1f5f9; color: #475569; }

  /* CARD BODY — Items */
  .mo-card-body { padding: 16px 20px; }
  .mo-items { display: flex; flex-direction: column; gap: 10px; }
  .mo-item {
    display: flex; align-items: center; gap: 12px;
  }
  .mo-item-img {
    width: 48px; height: 48px;
    border-radius: 8px; overflow: hidden;
    background: var(--c-bg); flex-shrink: 0;
    border: 1px solid var(--c-border);
  }
  .mo-item-img img { width: 100%; height: 100%; object-fit: cover; }
  .mo-item-ph {
    width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: center; font-size: 20px;
  }
  .mo-item-info { flex: 1; min-width: 0; }
  .mo-item-name {
    font-size: 13px; font-weight: 600; color: var(--c-dark);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    margin: 0 0 2px;
  }
  .mo-item-qty { font-size: 12px; color: var(--c-muted); margin: 0; }
  .mo-item-price {
    font-size: 13px; font-weight: 700; color: var(--c-accent);
    white-space: nowrap;
  }

  /* CARD FOOTER */
  .mo-card-foot {
    display: flex; align-items: center;
    justify-content: space-between;
    padding: 14px 20px;
    border-top: 1px solid var(--c-border);
  }
  .mo-total-label { font-size: 13px; color: var(--c-muted); }
  .mo-total-amt {
    font-family: 'Syne', sans-serif;
    font-size: 20px; font-weight: 800; color: var(--c-dark);
  }
  .mo-view-btn {
    padding: 8px 18px;
    background: var(--c-dark); color: #fff;
    border: none; border-radius: 9px;
    font-family: 'DM Sans', sans-serif;
    font-size: 13px; font-weight: 600;
    cursor: pointer; transition: all 0.2s;
  }
  .mo-view-btn:hover {
    background: var(--c-accent);
    transform: translateY(-1px);
  }

  /* LOADING */
  .mo-loading {
    display: flex; align-items: center; justify-content: center;
    min-height: 60vh; flex-direction: column; gap: 14px;
    color: var(--c-muted); font-size: 15px;
  }
  .mo-spinner {
    width: 36px; height: 36px;
    border: 3px solid var(--c-border);
    border-top-color: var(--c-dark);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* EMPTY */
  .mo-empty {
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    min-height: 55vh; gap: 14px;
    color: var(--c-muted); text-align: center;
  }
  .mo-empty-icon { font-size: 72px; opacity: 0.4; line-height: 1; }
  .mo-empty h2 {
    font-family: 'Syne', sans-serif;
    font-size: 24px; font-weight: 800;
    color: var(--c-dark); margin: 0;
  }
  .mo-empty p { font-size: 14px; margin: 0; }
  .mo-empty-btn {
    margin-top: 8px; padding: 12px 28px;
    background: var(--c-dark); color: #fff;
    border: none; border-radius: 11px;
    font-family: 'DM Sans', sans-serif;
    font-size: 14px; font-weight: 700;
    cursor: pointer; transition: all 0.2s;
  }
  .mo-empty-btn:hover { background: var(--c-accent); }
`;

const MyOrders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await getMyOrders();
        setOrders(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) {
    return (
      <>
        <style>{styles}</style>
        <div className="mo-page">
          <div className="mo-loading">
            <div className="mo-spinner" />
            <span>Loading your orders...</span>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{styles}</style>
      <div className="mo-page">
        <div className="mo-inner">
          <h1 className="mo-title">My Orders</h1>

          {orders.length === 0 ? (
            <div className="mo-empty">
              <div className="mo-empty-icon">📦</div>
              <h2>No orders yet</h2>
              <p>Abhi tak koi order nahi kiya!</p>
              <button className="mo-empty-btn" onClick={() => navigate("/products")}>
                Shop Now
              </button>
            </div>
          ) : (
            orders.map((order) => (
              <div key={order._id} className="mo-card">

                {/* Header */}
                <div className="mo-card-head">
                  <div className="mo-card-head-left">
                    <span className="mo-order-id">
                      Order #{order._id.slice(-8).toUpperCase()}
                    </span>
                    <span className="mo-order-date">
                      {new Date(order.createdAt).toLocaleDateString("en-PK", {
                        day: "numeric", month: "long", year: "numeric",
                      })}
                    </span>
                  </div>
                  <div className="mo-badges">
                    <span className="mo-badge mo-badge-cod">
                      {order.paymentMethod === "COD" ? "🏠 COD" : "💳 Online"}
                    </span>
                    <span className={`mo-badge ${order.isDelivered ? "mo-badge-delivered" : "mo-badge-pending"}`}>
                      {order.isDelivered ? "✅ Delivered" : "⏳ Pending"}
                    </span>
                  </div>
                </div>

                {/* Items */}
                <div className="mo-card-body">
                  <div className="mo-items">
                    {order.orderItems.map((item, i) => (
                      <div key={i} className="mo-item">
                        <div className="mo-item-img">
                          {item.image
                            ? <img src={item.image} alt={item.name} />
                            : <div className="mo-item-ph">📦</div>}
                        </div>
                        <div className="mo-item-info">
                          <p className="mo-item-name">{item.name}</p>
                          <p className="mo-item-qty">Qty: {item.quantity}</p>
                        </div>
                        <div className="mo-item-price">
                          {formatPrice(item.price * item.quantity)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer */}
                <div className="mo-card-foot">
                  <div>
                    <div className="mo-total-label">Total</div>
                    <div className="mo-total-amt">{formatPrice(order.totalPrice)}</div>
                  </div>
                  <button
                    className="mo-view-btn"
                    onClick={() => navigate(`/order/${order._id}`)}
                  >
                    View Details →
                  </button>
                </div>

              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default MyOrders;