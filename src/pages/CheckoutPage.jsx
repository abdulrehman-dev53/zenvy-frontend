import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { createOrder } from "../services/orderService";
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
    --radius: 14px;
    --shadow-sm: 0 2px 8px rgba(0,0,0,0.06);
  }

  * { box-sizing: border-box; }

  .ck-page {
    min-height: 100vh;
    background: var(--c-bg);
    padding: 48px 24px 80px;
    font-family: 'DM Sans', sans-serif;
  }
  .ck-inner {
    max-width: 1080px; margin: 0 auto;
    display: grid;
    grid-template-columns: 1fr 360px;
    gap: 28px; align-items: start;
  }
  @media (max-width: 820px) {
    .ck-inner { grid-template-columns: 1fr; }
  }

  .ck-title {
    font-family: 'Syne', sans-serif;
    font-size: 32px; font-weight: 800;
    color: var(--c-dark); margin: 0 0 28px;
    letter-spacing: -0.5px;
  }

  /* SECTION CARD */
  .ck-card {
    background: var(--c-white);
    border-radius: var(--radius);
    border: 1px solid var(--c-border);
    padding: 26px;
    margin-bottom: 20px;
    box-shadow: var(--shadow-sm);
  }
  .ck-card h2 {
    font-family: 'Syne', sans-serif;
    font-size: 17px; font-weight: 800;
    color: var(--c-dark); margin: 0 0 20px;
    display: flex; align-items: center; gap: 8px;
  }

  /* FORM */
  .ck-form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
  }
  .ck-form-full { grid-column: 1 / -1; }
  @media (max-width: 500px) {
    .ck-form-grid { grid-template-columns: 1fr; }
    .ck-form-full { grid-column: 1; }
  }

  .ck-field { display: flex; flex-direction: column; gap: 6px; }
  .ck-label {
    font-size: 12px; font-weight: 600;
    color: var(--c-muted);
    text-transform: uppercase; letter-spacing: 0.5px;
  }
  .ck-input {
    padding: 12px 14px;
    border: 1.5px solid var(--c-border);
    border-radius: 10px;
    font-family: 'DM Sans', sans-serif;
    font-size: 14px; color: var(--c-dark);
    background: var(--c-bg);
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .ck-input:focus {
    border-color: var(--c-dark);
    box-shadow: 0 0 0 3px rgba(24,24,27,0.08);
    background: var(--c-white);
  }
  .ck-input.error { border-color: var(--c-accent); }

  /* PAYMENT OPTIONS */
  .ck-pay-options { display: flex; flex-direction: column; gap: 10px; }
  .ck-pay-opt {
    display: flex; align-items: center; gap: 14px;
    padding: 14px 16px;
    border: 1.5px solid var(--c-border);
    border-radius: 11px; cursor: pointer;
    transition: border-color 0.2s, background 0.2s;
    background: var(--c-bg);
  }
  .ck-pay-opt.selected {
    border-color: var(--c-dark);
    background: var(--c-white);
  }
  .ck-pay-opt input[type="radio"] { display: none; }
  .ck-pay-radio {
    width: 18px; height: 18px;
    border: 2px solid var(--c-border);
    border-radius: 50%; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    transition: border-color 0.2s;
  }
  .ck-pay-opt.selected .ck-pay-radio {
    border-color: var(--c-dark);
  }
  .ck-pay-radio-dot {
    width: 8px; height: 8px;
    border-radius: 50%; background: var(--c-dark);
    display: none;
  }
  .ck-pay-opt.selected .ck-pay-radio-dot { display: block; }
  .ck-pay-info { flex: 1; }
  .ck-pay-name {
    font-size: 14px; font-weight: 600; color: var(--c-dark);
  }
  .ck-pay-desc { font-size: 12px; color: var(--c-muted); margin-top: 2px; }
  .ck-pay-icon { font-size: 24px; }

  /* COMING SOON BADGE */
  .ck-coming-soon {
    font-size: 10px; font-weight: 700;
    background: var(--c-accent-soft); color: var(--c-accent);
    border-radius: 5px; padding: 2px 7px;
    margin-left: 8px;
  }

  /* ORDER SUMMARY */
  .ck-summary {
    background: var(--c-white);
    border-radius: var(--radius);
    border: 1px solid var(--c-border);
    padding: 26px; position: sticky; top: 24px;
    box-shadow: var(--shadow-sm);
  }
  .ck-summary h2 {
    font-family: 'Syne', sans-serif;
    font-size: 18px; font-weight: 800;
    color: var(--c-dark); margin: 0 0 20px;
  }
  .ck-sum-items { display: flex; flex-direction: column; gap: 12px; margin-bottom: 16px; }
  .ck-sum-item {
    display: flex; align-items: center; gap: 12px;
  }
  .ck-sum-img {
    width: 48px; height: 48px;
    border-radius: 8px; overflow: hidden;
    background: var(--c-bg); flex-shrink: 0;
    border: 1px solid var(--c-border);
  }
  .ck-sum-img img { width: 100%; height: 100%; object-fit: cover; }
  .ck-sum-img-ph {
    width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: center; font-size: 20px;
  }
  .ck-sum-item-info { flex: 1; min-width: 0; }
  .ck-sum-item-name {
    font-size: 13px; font-weight: 600; color: var(--c-dark);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .ck-sum-item-qty { font-size: 12px; color: var(--c-muted); margin-top: 2px; }
  .ck-sum-item-price {
    font-size: 13px; font-weight: 700; color: var(--c-accent);
    white-space: nowrap;
  }

  .ck-divider { height: 1px; background: var(--c-border); margin: 16px 0; }
  .ck-sum-total {
    display: flex; justify-content: space-between; align-items: baseline;
    margin-bottom: 20px;
  }
  .ck-sum-total span:first-child { font-size: 15px; font-weight: 600; color: var(--c-dark); }
  .ck-sum-total-amt {
    font-family: 'Syne', sans-serif;
    font-size: 26px; font-weight: 800; color: var(--c-dark);
  }

  /* BUTTON */
  .ck-btn {
    width: 100%; padding: 14px;
    border: none; border-radius: 11px;
    font-family: 'DM Sans', sans-serif;
    font-size: 15px; font-weight: 700;
    cursor: pointer; transition: all 0.2s;
  }
  .ck-btn-primary {
    background: var(--c-dark); color: #fff;
  }
  .ck-btn-primary:hover:not(:disabled) {
    background: var(--c-accent);
    transform: translateY(-1px);
    box-shadow: 0 8px 24px rgba(212,70,15,0.28);
  }
  .ck-btn-primary:disabled {
    opacity: 0.6; cursor: not-allowed;
  }

  /* ERROR */
  .ck-error {
    background: #fff0ed; border: 1px solid #fecdc2;
    border-radius: 10px; padding: 12px 16px;
    font-size: 13px; color: var(--c-accent);
    margin-bottom: 16px;
  }

  /* BACK LINK */
  .ck-back {
    display: inline-flex; align-items: center; gap: 6px;
    font-size: 13px; color: var(--c-muted);
    cursor: pointer; margin-bottom: 24px;
    background: none; border: none; padding: 0;
    font-family: 'DM Sans', sans-serif;
    transition: color 0.2s;
  }
  .ck-back:hover { color: var(--c-dark); }
`;

const CheckoutPage = () => {
  const { cart, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    address: "",
    city: "",
    phone: "",
  });
  const [errors, setErrors] = useState({});
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  // Form change handler
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  // Validation
  const validate = () => {
    const newErrors = {};
    if (!form.fullName.trim()) newErrors.fullName = "Name required";
    if (!form.address.trim()) newErrors.address = "Address required";
    if (!form.city.trim()) newErrors.city = "City required";
    if (!form.phone.trim()) newErrors.phone = "Phone required";
    else if (!/^[0-9]{10,11}$/.test(form.phone.replace(/\s/g, "")))
      newErrors.phone = "Valid phone number required";
    return newErrors;
  };

  // Submit
  const handlePlaceOrder = async () => {
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    setApiError("");

    try {
      const orderData = {
        shippingAddress: {
          fullName: form.fullName,
          address: form.address,
          city: form.city,
          phone: form.phone,
        },
        paymentMethod,
      };

      const res = await createOrder(orderData);
      clearCart(); // local cart bhi clear karo
      navigate(`/order/${res.data._id}`); // confirmation page pe jao
    } catch (err) {
      setApiError(err.response?.data?.message || "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  // Agar cart empty ho
  if (cart.length === 0) {
    navigate("/cart");
    return null;
  }

  return (
    <>
      <style>{styles}</style>
      <div className="ck-page">
        <div className="ck-inner">

          {/* LEFT — Form */}
          <div>
            <button className="ck-back" onClick={() => navigate("/cart")}>
              ← Back to Cart
            </button>
            <h1 className="ck-title">Checkout</h1>

            {/* Shipping Address */}
            <div className="ck-card">
              <h2>📦 Shipping Address</h2>
              <div className="ck-form-grid">
                <div className="ck-field ck-form-full">
                  <label className="ck-label">Full Name</label>
                  <input
                    className={`ck-input ${errors.fullName ? "error" : ""}`}
                    name="fullName"
                    placeholder=""
                    value={form.fullName}
                    onChange={handleChange}
                  />
                  {errors.fullName && (
                    <span style={{ fontSize: 12, color: "var(--c-accent)" }}>{errors.fullName}</span>
                  )}
                </div>

                <div className="ck-field ck-form-full">
                  <label className="ck-label">Street Address</label>
                  <input
                    className={`ck-input ${errors.address ? "error" : ""}`}
                    name="address"
                    placeholder=""
                    value={form.address}
                    onChange={handleChange}
                  />
                  {errors.address && (
                    <span style={{ fontSize: 12, color: "var(--c-accent)" }}>{errors.address}</span>
                  )}
                </div>

                <div className="ck-field">
                  <label className="ck-label">City</label>
                  <input
                    className={`ck-input ${errors.city ? "error" : ""}`}
                    name="city"
                    placeholder=""
                    value={form.city}
                    onChange={handleChange}
                  />
                  {errors.city && (
                    <span style={{ fontSize: 12, color: "var(--c-accent)" }}>{errors.city}</span>
                  )}
                </div>

                <div className="ck-field">
                  <label className="ck-label">Phone Number</label>
                  <input
                    className={`ck-input ${errors.phone ? "error" : ""}`}
                    name="phone"
                    placeholder="03001234567"
                    value={form.phone}
                    onChange={handleChange}
                  />
                  {errors.phone && (
                    <span style={{ fontSize: 12, color: "var(--c-accent)" }}>{errors.phone}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="ck-card">
              <h2>💳 Payment Method</h2>
              <div className="ck-pay-options">

                {/* COD */}
                <div
                  className={`ck-pay-opt ${paymentMethod === "COD" ? "selected" : ""}`}
                  onClick={() => setPaymentMethod("COD")}
                >
                  <span className="ck-pay-icon">🏠</span>
                  <div className="ck-pay-info">
                    <div className="ck-pay-name">Cash on Delivery</div>
                    <div className="ck-pay-desc">Pay when your order arrives</div>
                  </div>
                  <div className="ck-pay-radio">
                    <div className="ck-pay-radio-dot" />
                  </div>
                </div>

                {/* Online — Coming Soon */}
                <div
                  className={`ck-pay-opt ${paymentMethod === "Online" ? "selected" : ""}`}
                  onClick={() => setPaymentMethod("Online")}
                  style={{ opacity: 0.6 }}
                >
                  <span className="ck-pay-icon">💳</span>
                  <div className="ck-pay-info">
                    <div className="ck-pay-name">
                      Online Payment
                      <span className="ck-coming-soon">Coming Soon</span>
                    </div>
                    <div className="ck-pay-desc">Credit / Debit card</div>
                  </div>
                  <div className="ck-pay-radio">
                    <div className="ck-pay-radio-dot" />
                  </div>
                </div>

              </div>
            </div>
          </div>

          {/* RIGHT — Summary */}
          <div className="ck-summary">
            <h2>Order Summary</h2>

            <div className="ck-sum-items">
              {cart.map((item) => (
                <div key={item._id} className="ck-sum-item">
                  <div className="ck-sum-img">
                    {item.image
                      ? <img src={item.image} alt={item.name} />
                      : <div className="ck-sum-img-ph">📦</div>}
                  </div>
                  <div className="ck-sum-item-info">
                    <div className="ck-sum-item-name">{item.name}</div>
                    <div className="ck-sum-item-qty">Qty: {item.qty}</div>
                  </div>
                  <div className="ck-sum-item-price">
                    {formatPrice(item.price * item.qty)}
                  </div>
                </div>
              ))}
            </div>

            <div className="ck-divider" />

            <div className="ck-sum-total">
              <span>Total</span>
              <span className="ck-sum-total-amt">{formatPrice(cartTotal)}</span>
            </div>

            {apiError && <div className="ck-error">⚠️ {apiError}</div>}

            <button
              className="ck-btn ck-btn-primary"
              onClick={handlePlaceOrder}
              disabled={loading}
            >
              {loading ? "Placing Order..." : "Place Order →"}
            </button>
          </div>

        </div>
      </div>
    </>
  );
};

export default CheckoutPage;