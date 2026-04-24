import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext"; // apna actual path yahan fix karo
import { getItemPrice, getItemSubtotal, formatPrice } from "../services/cartService"; // apna actual path

/* ─────────────────────────────────────────
   STYLES
───────────────────────────────────────── */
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
    --radius: 14px;
    --shadow-sm: 0 2px 8px rgba(0,0,0,0.06);
    --shadow-lg: 0 24px 64px rgba(0,0,0,0.14);
    --trans: 0.28s cubic-bezier(0.4,0,0.2,1);
  }

  /* OVERLAY */
  .crt-overlay {
    position: fixed; inset: 0;
    background: rgba(24,24,27,0);
    backdrop-filter: blur(0px);
    z-index: 998;
    pointer-events: none;
    transition: background var(--trans), backdrop-filter var(--trans);
  }
  .crt-overlay.open {
    background: rgba(24,24,27,0.5);
    backdrop-filter: blur(3px);
    pointer-events: all;
  }

  /* SIDEBAR */
  .crt-sidebar {
    position: fixed;
    top: 0; right: 0;
    height: 100dvh;
    width: 420px;
    max-width: 95vw;
    background: var(--c-white);
    z-index: 999;
    display: flex;
    flex-direction: column;
    transform: translateX(110%);
    transition: transform var(--trans);
    font-family: 'DM Sans', sans-serif;
  }
  .crt-sidebar.open { transform: translateX(0); }

  .crt-sidebar-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 22px 24px;
    background: var(--c-dark);
    color: #fff;
    flex-shrink: 0;
  }
  .crt-sidebar-head h2 {
    font-family: 'Syne', sans-serif;
    font-size: 20px; font-weight: 800;
    margin: 0;
    display: flex; align-items: center; gap: 10px;
  }
  .crt-badge {
    background: var(--c-accent);
    color: #fff;
    font-size: 11px; font-weight: 700;
    min-width: 22px; height: 22px;
    border-radius: 99px;
    display: inline-flex; align-items: center; justify-content: center;
    padding: 0 6px;
  }
  .crt-close-btn {
    width: 36px; height: 36px;
    background: rgba(255,255,255,0.1);
    border: none; border-radius: 9px;
    color: #fff; font-size: 18px;
    cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: background 0.2s;
  }
  .crt-close-btn:hover { background: rgba(255,255,255,0.2); }

  .crt-sidebar-body {
    flex: 1; overflow-y: auto;
    padding: 18px;
    display: flex; flex-direction: column; gap: 12px;
  }

  /* SIDEBAR ITEM */
  .crt-sb-item {
    display: flex; align-items: center; gap: 14px;
    background: var(--c-bg);
    border-radius: 12px;
    padding: 12px 14px;
    border: 1px solid var(--c-border);
    transition: box-shadow 0.2s;
  }
  .crt-sb-item:hover { box-shadow: var(--shadow-sm); }

  .crt-sb-img {
    width: 60px; height: 60px;
    border-radius: 10px; overflow: hidden;
    background: var(--c-border); flex-shrink: 0;
  }
  .crt-sb-img img { width: 100%; height: 100%; object-fit: cover; }
  .crt-sb-placeholder {
    width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: center;
    font-size: 26px;
  }

  .crt-sb-info { flex: 1; min-width: 0; }
  .crt-sb-name {
    font-size: 14px; font-weight: 600; color: var(--c-dark);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    margin: 0 0 6px;
  }
  .crt-sb-meta { display: flex; align-items: center; gap: 8px; }

  /* qty controls */
  .crt-qty-ctrl {
    display: flex; align-items: center; gap: 6px;
  }
  .crt-qty-btn {
    width: 24px; height: 24px;
    border: 1px solid var(--c-border);
    border-radius: 6px; background: var(--c-white);
    font-size: 14px; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: background 0.15s, border-color 0.15s;
    color: var(--c-dark); font-weight: 700;
  }
  .crt-qty-btn:hover { background: var(--c-accent-soft); border-color: var(--c-accent); }
  .crt-qty-num { font-size: 14px; font-weight: 700; color: var(--c-dark); min-width: 20px; text-align: center; }

  .crt-sb-price { font-size: 13px; font-weight: 700; color: var(--c-accent); margin-left: auto; }
  .crt-sb-sale-badge {
    font-size: 10px; font-weight: 700;
    background: var(--c-accent); color: #fff;
    border-radius: 5px; padding: 1px 5px;
  }

  .crt-rm-btn {
    background: none; border: none;
    color: var(--c-muted); cursor: pointer; font-size: 15px;
    width: 30px; height: 30px; border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    transition: background 0.2s, color 0.2s; flex-shrink: 0;
  }
  .crt-rm-btn:hover { background: #fff0ed; color: var(--c-accent); }

  /* SIDEBAR FOOTER */
  .crt-sidebar-foot {
    padding: 20px 24px;
    border-top: 1px solid var(--c-border);
    flex-shrink: 0;
    display: flex; flex-direction: column; gap: 10px;
  }
  .crt-total-row {
    display: flex; justify-content: space-between; align-items: baseline;
    margin-bottom: 4px;
  }
  .crt-total-label { font-size: 14px; color: var(--c-muted); }
  .crt-total-amt {
    font-family: 'Syne', sans-serif;
    font-size: 24px; font-weight: 800; color: var(--c-dark);
  }

  /* BUTTONS */
  .crt-btn {
    border: none; border-radius: 11px;
    cursor: pointer; font-family: 'DM Sans', sans-serif;
    font-weight: 600; font-size: 14px;
    padding: 13px 20px;
    transition: all 0.2s; text-align: center;
  }
  .crt-btn-primary { background: var(--c-dark); color: #fff; }
  .crt-btn-primary:hover {
    background: var(--c-accent);
    transform: translateY(-1px);
    box-shadow: 0 8px 24px rgba(212,70,15,0.28);
  }
  .crt-btn-ghost {
    background: transparent; color: var(--c-muted);
    border: 1px solid var(--c-border);
  }
  .crt-btn-ghost:hover {
    color: var(--c-accent); border-color: var(--c-accent);
    background: var(--c-accent-soft);
  }
  .crt-btn-outline {
    background: transparent;
    border: 2px solid var(--c-dark); color: var(--c-dark);
  }
  .crt-btn-outline:hover { background: var(--c-dark); color: #fff; }
  .crt-btn-full { width: 100%; }

  /* EMPTY */
  .crt-empty {
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    gap: 14px; padding: 60px 20px;
    color: var(--c-muted); text-align: center; flex: 1;
  }
  .crt-empty-icon { font-size: 56px; opacity: 0.5; line-height: 1; }
  .crt-empty p { font-size: 15px; margin: 0; }

  /* ─── CART PAGE ─── */
  .crt-page {
    min-height: 100vh;
    background: var(--c-bg);
    padding: 48px 24px 80px;
    font-family: 'DM Sans', sans-serif;
  }
  .crt-page-inner {
    max-width: 1080px; margin: 0 auto;
    display: grid;
    grid-template-columns: 1fr 340px;
    gap: 28px; align-items: start;
  }
  @media (max-width: 820px) {
    .crt-page-inner { grid-template-columns: 1fr; }
  }

  .crt-page-head {
    display: flex; align-items: center;
    justify-content: space-between; margin-bottom: 24px;
  }
  .crt-page-title {
    font-family: 'Syne', sans-serif;
    font-size: 32px; font-weight: 800;
    color: var(--c-dark); margin: 0; letter-spacing: -0.5px;
  }

  .crt-page-list {
    list-style: none; padding: 0; margin: 0;
    display: flex; flex-direction: column; gap: 14px;
  }
  .crt-page-item {
    display: grid;
    grid-template-columns: 100px 1fr auto auto 36px;
    align-items: center; gap: 18px;
    background: var(--c-white);
    border-radius: var(--radius);
    padding: 18px;
    border: 1px solid var(--c-border);
    transition: box-shadow 0.2s, transform 0.2s;
  }
  .crt-page-item:hover {
    box-shadow: var(--shadow-sm);
    transform: translateY(-1px);
  }
  @media (max-width: 600px) {
    .crt-page-item { grid-template-columns: 72px 1fr 36px; }
    .crt-pi-qty-wrap, .crt-pi-sub { display: none; }
  }

  .crt-pi-img {
    width: 100px; height: 100px;
    border-radius: 10px; overflow: hidden; background: var(--c-bg);
  }
  .crt-pi-img img { width: 100%; height: 100%; object-fit: cover; }

  .crt-pi-name {
    font-size: 15px; font-weight: 700;
    color: var(--c-dark); margin: 0 0 4px;
  }
  .crt-pi-unit { font-size: 13px; color: var(--c-muted); margin: 0; }
  .crt-pi-sale {
    display: inline-block; margin-top: 4px;
    font-size: 11px; font-weight: 700;
    background: var(--c-accent); color: #fff;
    border-radius: 5px; padding: 1px 6px;
  }

  .crt-pi-qty-wrap {
    display: flex; flex-direction: column; align-items: center; gap: 4px;
  }
  .crt-pi-qty-label {
    font-size: 11px; color: var(--c-muted);
    text-transform: uppercase; letter-spacing: 0.6px;
  }
  .crt-pi-qty-ctrl { display: flex; align-items: center; gap: 8px; }
  .crt-pi-qty-btn {
    width: 30px; height: 30px;
    border: 1px solid var(--c-border);
    border-radius: 8px; background: var(--c-bg);
    font-size: 16px; font-weight: 700; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: background 0.15s, border-color 0.15s; color: var(--c-dark);
  }
  .crt-pi-qty-btn:hover { background: var(--c-accent-soft); border-color: var(--c-accent); }
  .crt-pi-qty-num {
    font-family: 'Syne', sans-serif;
    font-size: 20px; font-weight: 800;
    color: var(--c-dark); min-width: 28px; text-align: center;
  }

  .crt-pi-sub {
    font-family: 'Syne', sans-serif;
    font-size: 18px; font-weight: 800;
    color: var(--c-accent); text-align: right; white-space: nowrap;
  }
  .crt-pi-rm {
    background: none; border: none; color: var(--c-muted);
    cursor: pointer; width: 36px; height: 36px; border-radius: 9px;
    display: flex; align-items: center; justify-content: center;
    font-size: 18px; transition: background 0.2s, color 0.2s;
  }
  .crt-pi-rm:hover { background: #fff0ed; color: var(--c-accent); }

  /* SUMMARY */
  .crt-summary {
    background: var(--c-white);
    border-radius: var(--radius);
    border: 1px solid var(--c-border);
    padding: 26px; position: sticky; top: 24px;
    box-shadow: var(--shadow-sm);
  }
  .crt-summary h2 {
    font-family: 'Syne', sans-serif;
    font-size: 20px; font-weight: 800;
    color: var(--c-dark); margin: 0 0 20px;
  }
  .crt-sum-lines { display: flex; flex-direction: column; gap: 11px; margin-bottom: 16px; }
  .crt-sum-line {
    display: flex; justify-content: space-between;
    font-size: 13px; color: var(--c-muted);
  }
  .crt-sum-line span:last-child { color: var(--c-dark); font-weight: 500; }
  .crt-sum-divider { height: 1px; background: var(--c-border); margin: 18px 0; }
  .crt-sum-total {
    display: flex; justify-content: space-between;
    align-items: baseline; margin-bottom: 22px;
  }
  .crt-sum-total span:first-child { font-size: 15px; font-weight: 600; color: var(--c-dark); }
  .crt-sum-total-amt {
    font-family: 'Syne', sans-serif;
    font-size: 26px; font-weight: 800; color: var(--c-dark);
  }

  /* PAGE EMPTY */
  .crt-page-empty {
    grid-column: 1 / -1;
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    min-height: 55vh; gap: 16px;
    color: var(--c-muted); text-align: center;
  }
  .crt-page-empty-icon { font-size: 80px; opacity: 0.4; line-height: 1; }
  .crt-page-empty h2 {
    font-family: 'Syne', sans-serif;
    font-size: 26px; font-weight: 800; color: var(--c-dark); margin: 0;
  }
  .crt-page-empty p { margin: 0; font-size: 15px; }
`;

/* ─────────────────────────────────────────
   CART SIDEBAR
───────────────────────────────────────── */
export const CartSidebar = ({ open, onClose }) => {
  const { cart, removeFromCart, updateQty, clearCart, cartCount, cartTotal } = useCart();
  const navigate = useNavigate();

  const handleCheckout = () => {
    onClose();
    navigate("/checkout");
  };

  return (
    <>
      <div className={`crt-overlay ${open ? "open" : ""}`} onClick={onClose} />
      <aside className={`crt-sidebar ${open ? "open" : ""}`}>

        {/* Header */}
        <div className="crt-sidebar-head">
          <h2>
            🛒 Cart
            {cartCount > 0 && <span className="crt-badge">{cartCount}</span>}
          </h2>
          <button className="crt-close-btn" onClick={onClose}>✕</button>
        </div>

        {/* Body */}
        <div className="crt-sidebar-body">
          {cart.length === 0 ? (
            <div className="crt-empty">
              <div className="crt-empty-icon">🛍️</div>
              <p>Your cart is empty</p>
              <button className="crt-btn crt-btn-outline" onClick={onClose}>
                Continue Shopping
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const price = getItemPrice(item);
              return (
                <div key={item._id} className="crt-sb-item">
                  {/* Image */}
                  <div className="crt-sb-img">
                    {item.image
                      ? <img src={item.image} alt={item.name} />
                      : <div className="crt-sb-placeholder">📦</div>}
                  </div>

                  {/* Info */}
                  <div className="crt-sb-info">
                    <p className="crt-sb-name">{item.name}</p>
                    <div className="crt-sb-meta">
                      {/* Qty controls — updateQty use kar raha hai */}
                      <div className="crt-qty-ctrl">
                        <button className="crt-qty-btn" onClick={() => updateQty(item._id, item.qty - 1)}>−</button>
                        <span className="crt-qty-num">{item.qty}</span>
                        <button
                          className="crt-qty-btn"
                          onClick={() => updateQty(item._id, item.qty + 1)}
                          disabled={item.qty >= item.countInStock}
                        >+</button>
                      </div>
                      {item.isOnSale && <span className="crt-sb-sale-badge">SALE</span>}
                      <span className="crt-sb-price">{formatPrice(price * item.qty)}</span>
                    </div>
                  </div>

                  {/* Remove */}
                  <button className="crt-rm-btn" onClick={() => removeFromCart(item._id)}>🗑</button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="crt-sidebar-foot">
            <div className="crt-total-row">
              <span className="crt-total-label">Total</span>
              <span className="crt-total-amt">{formatPrice(cartTotal)}</span>
            </div>
            <button className="crt-btn crt-btn-primary crt-btn-full" onClick={handleCheckout}>
              Checkout →
            </button>
            <button className="crt-btn crt-btn-ghost crt-btn-full" onClick={clearCart}>
              Clear Cart
            </button>
          </div>
        )}
      </aside>
    </>
  );
};

/* ─────────────────────────────────────────
   CART PAGE
───────────────────────────────────────── */
const CartPage = () => {
  const { cart, removeFromCart, updateQty, clearCart, cartTotal } = useCart();
  const navigate = useNavigate();

  return (
    <>
      <style>{styles}</style>

      <div className="crt-page">
        <div className="crt-page-inner">

          {cart.length === 0 ? (
            <div className="crt-page-empty">
              <div className="crt-page-empty-icon">🛒</div>
              <h2>Your cart is empty</h2>
              <p>Add something and come back!</p>
              <button
                className="crt-btn crt-btn-primary"
                style={{ marginTop: 8 }}
                onClick={() => navigate("/products")}
              >
                Browse Products
              </button>
            </div>
          ) : (
            <>
              {/* LEFT — Items */}
              <div>
                <div className="crt-page-head">
                  <h1 className="crt-page-title">Your Cart</h1>
                  <button
                    className="crt-btn crt-btn-ghost"
                    style={{ fontSize: 13, padding: "8px 14px" }}
                    onClick={clearCart}
                  >
                    Clear All
                  </button>
                </div>

                <ul className="crt-page-list">
                  {cart.map((item) => {
                    const price = getItemPrice(item);
                    return (
                      <li key={item._id} className="crt-page-item">
                        {/* Image */}
                        <div className="crt-pi-img">
                          {item.image
                            ? <img src={item.image} alt={item.name} />
                            : <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>📦</div>}
                        </div>

                        {/* Name + price */}
                        <div>
                          <p className="crt-pi-name">{item.name}</p>
                          <p className="crt-pi-unit">{formatPrice(price)} / item</p>
                          {item.isOnSale && <span className="crt-pi-sale">SALE</span>}
                        </div>

                        {/* Qty controls — updateQty use kar raha hai */}
                        <div className="crt-pi-qty-wrap">
                          <span className="crt-pi-qty-label">Qty</span>
                          <div className="crt-pi-qty-ctrl">
                            <button className="crt-pi-qty-btn" onClick={() => updateQty(item._id, item.qty - 1)}>−</button>
                            <span className="crt-pi-qty-num">{item.qty}</span>
                            <button
                              className="crt-pi-qty-btn"
                              onClick={() => updateQty(item._id, item.qty + 1)}
                              disabled={item.qty >= item.countInStock}
                            >+</button>
                          </div>
                        </div>

                        {/* Subtotal */}
                        <div className="crt-pi-sub">{formatPrice(getItemSubtotal(item))}</div>

                        {/* Remove */}
                        <button className="crt-pi-rm" onClick={() => removeFromCart(item._id)}>✕</button>
                      </li>
                    );
                  })}
                </ul>

                <button
                  className="crt-btn crt-btn-outline"
                  style={{ marginTop: 20 }}
                  onClick={() => navigate("/products")}
                >
                  ← Continue Shopping
                </button>
              </div>

              {/* RIGHT — Summary */}
              <div className="crt-summary">
                <h2>Order Summary</h2>
                <div className="crt-sum-lines">
                  {cart.map((item) => (
                    <div key={item._id} className="crt-sum-line">
                      <span>{item.name} ×{item.qty}</span>
                      <span>{formatPrice(getItemSubtotal(item))}</span>
                    </div>
                  ))}
                </div>
                <div className="crt-sum-divider" />
                <div className="crt-sum-total">
                  <span>Total</span>
                  <span className="crt-sum-total-amt">{formatPrice(cartTotal)}</span>
                </div>
                <button
                  className="crt-btn crt-btn-primary crt-btn-full"
                  onClick={() => navigate("/checkout")}
                >
                  Proceed to Checkout →
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default CartPage;
