// ============================================================
//  Product.jsx  —  Zenvy  |  Customer Storefront
//  ✅ Real ratings | Real sale price | No fake data | Reviews
// ============================================================
import { useEffect, useState } from "react";
import { getProducts, createReview } from "../services/productService";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "../styles/product.css";

// ── Category icons ────────────────────────────────────────
const CAT_ICONS = {
  electronics: "🖥️", clothing: "👕", food: "🍕",
  books: "📚", beauty: "💄", sports: "⚽", default: "📦",
};
const catIcon = (c = "") => CAT_ICONS[c?.toLowerCase()] || CAT_ICONS.default;

// ── Seller label ──────────────────────────────────────────
const sellerLabel = (p) => {
  if (p.addedByAdmin) return { text: "Zenvy Official", official: true };
  return { text: p.addedBy || p.user?.name || "Zenvy Seller", official: false };
};

// ── Effective price ───────────────────────────────────────
const effectivePrice = (p) => (p.isOnSale && p.salePrice ? p.salePrice : p.price);

// ── Real Star display ─────────────────────────────────────
const StarDisplay = ({ rating = 0, count = 0, size = "sm" }) => {
  const full  = Math.floor(rating);
  const half  = rating - full >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);
  return (
    <span className={`zp-stars zp-stars-${size}`}>
      {"★".repeat(full)}
      {half ? "½" : ""}
      {"☆".repeat(empty)}
      {count > 0 && <span className="zp-rating-count">({count})</span>}
      {count === 0 && <span className="zp-rating-count zp-no-review">No reviews yet</span>}
    </span>
  );
};

// ════════════════════════════════════════════════════════
export default function Products() {
  const { addToCart, cartCount } = useCart();
  const { isLoggedIn, isSeller, isAdmin, user } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState("");
  const [category, setCategory]     = useState("All");
  const [sort, setSort]             = useState("default");
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [addedIds, setAddedIds]     = useState(new Set());
  const [wishlist, setWishlist]     = useState(new Set());

  // Quick view state
  const [quickView, setQuickView]   = useState(null);

  // Review modal state
  const [reviewModal, setReviewModal]       = useState(null);
  const [reviewRating, setReviewRating]     = useState(0);
  const [reviewHover, setReviewHover]       = useState(0);
  const [reviewComment, setReviewComment]   = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  // ── Load products ────────────────────────────────────
  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = async () => {
    try {
      const data = await getProducts();
      setProducts(data);
    } catch {
      toast.error("Failed to load products.");
    }
    setLoading(false);
  };

  // ── Categories ────────────────────────────────────────
  const categories = ["All", ...new Set(products.map((p) => p.category).filter(Boolean))];

  // ── Filter + Sort ─────────────────────────────────────
  let filtered = products.filter((p) => {
    const matchCat  = category === "All" || p.category === category;
    const matchSrch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchSale = !onSaleOnly || p.isOnSale;
    return matchCat && matchSrch && matchSale;
  });

  if (sort === "price-asc")  filtered = [...filtered].sort((a, b) => effectivePrice(a) - effectivePrice(b));
  if (sort === "price-desc") filtered = [...filtered].sort((a, b) => effectivePrice(b) - effectivePrice(a));
  if (sort === "name")       filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "rating")     filtered = [...filtered].sort((a, b) => (b.rating || 0) - (a.rating || 0));
  if (sort === "sale")       filtered = [...filtered].sort((a, b) => (b.isOnSale ? 1 : 0) - (a.isOnSale ? 1 : 0));

  // ── Add to cart ───────────────────────────────────────
  const handleAddToCart = (product) => {
    const added = addToCart(product);
    if (!added) return;
    setAddedIds((prev) => new Set([...prev, product._id]));
    toast.success(`${product.name} added to cart!`);
    setTimeout(() => {
      setAddedIds((prev) => { const n = new Set(prev); n.delete(product._id); return n; });
    }, 1800);
  };

  // ── Wishlist ──────────────────────────────────────────
  const toggleWishlist = (id) => {
    setWishlist((prev) => {
      const n = new Set(prev);
      if (n.has(id)) { n.delete(id); toast.info("Removed from wishlist"); }
      else           { n.add(id);    toast.success("Added to wishlist ♥"); }
      return n;
    });
  };

  // ── Submit Review ─────────────────────────────────────
  const handleReviewSubmit = async () => {
    if (!isLoggedIn) { toast.error("Please login to review"); navigate("/login"); return; }
    if (reviewRating === 0) { toast.error("Please select a rating"); return; }
    if (!reviewComment.trim()) { toast.error("Please write a comment"); return; }
    setReviewSubmitting(true);
    try {
      await createReview(reviewModal._id, { rating: reviewRating, comment: reviewComment });
      toast.success("Review submitted ✅");
      setReviewModal(null);
      setReviewRating(0);
      setReviewComment("");
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || "Review failed");
    }
    setReviewSubmitting(false);
  };

  // ── Discount % ────────────────────────────────────────
  const discountPct = (p) =>
    p.isOnSale && p.salePrice
      ? Math.round(((p.price - p.salePrice) / p.price) * 100)
      : null;

  // ════════════════════════════════════════════════════
  return (
    <>
      {/* ══ Review Modal ══ */}
      {reviewModal && (
        <div className="zp-modal-bg" onClick={() => setReviewModal(null)}>
          <div className="zp-review-modal" onClick={(e) => e.stopPropagation()}>
            <button className="zp-modal-close" onClick={() => setReviewModal(null)}>✕</button>
            <h3 className="zp-rm-title">Write a Review</h3>
            <p className="zp-rm-product">{reviewModal.name}</p>

            <div className="zp-rm-stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={`zp-rm-star ${star <= (reviewHover || reviewRating) ? "active" : ""}`}
                  onClick={() => setReviewRating(star)}
                  onMouseEnter={() => setReviewHover(star)}
                  onMouseLeave={() => setReviewHover(0)}
                >★</span>
              ))}
              {reviewRating > 0 && (
                <span className="zp-rm-rating-label">
                  {["", "Poor", "Fair", "Good", "Very Good", "Excellent"][reviewRating]}
                </span>
              )}
            </div>

            <textarea
              className="zp-rm-textarea"
              placeholder="Share your experience with this product..."
              rows={4}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
            />
            <button
              className="zp-rm-submit"
              onClick={handleReviewSubmit}
              disabled={reviewSubmitting}
            >
              {reviewSubmitting ? "Submitting..." : "Submit Review"}
            </button>
          </div>
        </div>
      )}

      {/* ══ Quick View Modal ══ */}
      {quickView && (
        <div className="zp-modal-bg" onClick={() => setQuickView(null)}>
          <div className="zp-modal" onClick={(e) => e.stopPropagation()}>
            <button className="zp-modal-close" onClick={() => setQuickView(null)}>✕</button>

            <div className="zp-modal-visual">
              {quickView.image && quickView.image !== "demo.jpg"
                ? <img src={quickView.image} alt={quickView.name} />
                : <span className="zp-modal-icon">{catIcon(quickView.category)}</span>
              }
            </div>

            <div className="zp-modal-info">
              <p className="zp-modal-cat">{quickView.category || "General"}</p>
              <h2 className="zp-modal-name">{quickView.name}</h2>
              <StarDisplay rating={quickView.rating || 0} count={quickView.numReviews || 0} size="md" />
              <p className="zp-modal-desc">{quickView.description || "No description available."}</p>

              {quickView.isOnSale && quickView.salePrice ? (
                <div className="zp-modal-sale-row">
                  <span className="zp-modal-sale-badge">🔥 {discountPct(quickView)}% OFF</span>
                  <span className="zp-modal-orig-price">Rs. {Number(quickView.price).toLocaleString()}</span>
                </div>
              ) : null}

              <div className="zp-modal-meta">
                <span className="zp-modal-price">
                  Rs. {Number(effectivePrice(quickView)).toLocaleString()}
                </span>
                <span className={`zp-modal-stock ${quickView.countInStock === 0 ? "out" : ""}`}>
                  {quickView.countInStock > 0 ? `${quickView.countInStock} in stock` : "Out of Stock"}
                </span>
              </div>

              {quickView.soldCount > 0 && (
                <p className="zp-modal-sold">🛒 {quickView.soldCount} sold</p>
              )}

              {(() => {
                const s = sellerLabel(quickView);
                return (
                  <p className="zp-modal-seller">
                    Sold by: <span className={s.official ? "official" : ""}>{s.text}</span>
                  </p>
                );
              })()}

              <div className="zp-modal-btns">
                <button
                  className="zp-modal-btn"
                  onClick={() => { handleAddToCart(quickView); setQuickView(null); }}
                  disabled={quickView.countInStock === 0}
                >
                  {quickView.countInStock === 0 ? "Out of Stock" : "Add to Cart"}
                </button>
                <button
                  className="zp-modal-btn-review"
                  onClick={() => { setQuickView(null); setReviewModal(quickView); }}
                >
                  ⭐ Write Review
                </button>
              </div>

              {quickView.reviews && quickView.reviews.length > 0 && (
                <div className="zp-modal-reviews">
                  <h4 className="zp-modal-reviews-title">Customer Reviews</h4>
                  {quickView.reviews.slice(0, 3).map((r) => (
                    <div key={r._id} className="zp-modal-review-item">
                      <div className="zp-modal-review-top">
                        <span className="zp-modal-review-name">{r.name}</span>
                        <span className="zp-modal-review-stars">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>
                      </div>
                      <p className="zp-modal-review-comment">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="zp-root">

        {/* ── Top Banner ── */}
        <div className="zp-banner">
          <span>🔥 Free delivery on orders above Rs. 2,000</span>
          <span className="zp-banner-sep">|</span>
          <span>✅ 100% Authentic Products</span>
          <span className="zp-banner-sep">|</span>
          <span>🔄 Easy Returns</span>
        </div>

        {/* ── Header ── */}
        <header className="zp-header">
          <div className="zp-header-inner">
            <div className="zp-logo">
              <span className="zp-logo-z">Z</span>
              <span className="zp-logo-rest">envy</span>
            </div>
            <div className="zp-searchbar">
              <input
                placeholder="Search products, brands and more..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button className="zp-search-btn">🔍</button>
            </div>
            <div className="zp-header-actions">
              {(isSeller || isAdmin) && (
                <button
                  className="zp-header-btn zp-seller-btn"
                  onClick={() => navigate(isAdmin ? "/admin" : "/seller-dashboard")}
                >
                  🏪 <span>Dashboard</span>
                </button>
              )}
              {isLoggedIn
                ? <button className="zp-header-btn">👤 <span>{user?.name?.split(" ")[0]}</span></button>
                : <button className="zp-header-btn" onClick={() => navigate("/login")}>👤 <span>Login</span></button>
              }
              <button className="zp-header-btn zp-cart-btn-header" onClick={() => navigate("/cart")}>
                🛒 <span>Cart</span>
                {cartCount > 0 && <span className="zp-cart-badge">{cartCount}</span>}
              </button>
            </div>
          </div>
        </header>

        {/* ── Category Nav ── */}
        <nav className="zp-catnav">
          <div className="zp-catnav-inner">
            {categories.map((c) => (
              <button
                key={c}
                className={`zp-catbtn ${category === c ? "active" : ""}`}
                onClick={() => setCategory(c)}
              >
                {c !== "All" && <span>{catIcon(c)}</span>} {c}
              </button>
            ))}
          </div>
        </nav>

        {/* ── Main ── */}
        <main className="zp-main">

          {/* Hero */}
          <div className="zp-hero">
            <div className="zp-hero-text">
              <p className="zp-hero-sub">Welcome to</p>
              <h1 className="zp-hero-title">Zenvy Store</h1>
              <p className="zp-hero-desc">Shop the latest products from verified sellers & Zenvy Official.</p>
              <button className="zp-hero-cta">Shop Now →</button>
            </div>
            <div className="zp-hero-visual">🛍️</div>
          </div>

          {/* Toolbar */}
          <div className="zp-toolbar">
            <div className="zp-toolbar-left">
              <p className="zp-results">
                {filtered.length} results
                {category !== "All" && ` in "${category}"`}
                {search && ` for "${search}"`}
              </p>
              <button
                className={`zp-sale-filter ${onSaleOnly ? "active" : ""}`}
                onClick={() => setOnSaleOnly(!onSaleOnly)}
              >
                🔥 {onSaleOnly ? "All Products" : "On Sale"}
              </button>
            </div>
            <div className="zp-sort">
              <label>Sort:</label>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="default">Featured</option>
                <option value="sale">Sale First</option>
                <option value="rating">Top Rated</option>
                <option value="price-asc">Price: Low → High</option>
                <option value="price-desc">Price: High → Low</option>
                <option value="name">Name A–Z</option>
              </select>
            </div>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="zp-loading">
              <div className="zp-loader" />
              <p>Loading products...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="zp-empty">
              <div className="zp-empty-icon">🔍</div>
              <h3>No products found</h3>
              <p>Try a different search or category.</p>
            </div>
          ) : (
            <div className="zp-grid">
              {filtered.map((p, i) => {
                const seller     = sellerLabel(p);
                const isAdded    = addedIds.has(p._id);
                const isWish     = wishlist.has(p._id);
                const outOfStock = p.countInStock === 0;
                const pct        = discountPct(p);
                const finalPrice = effectivePrice(p);

                return (
                  <div
                    key={p._id}
                    className={`zp-card ${outOfStock ? "zp-card-out" : ""}`}
                    style={{ animationDelay: `${i * 0.04}s` }}
                  >
                    {/* Wishlist */}
                    <button className={`zp-wish ${isWish ? "active" : ""}`} onClick={() => toggleWishlist(p._id)}>♥</button>

                    {outOfStock && <div className="zp-out-overlay">OUT OF STOCK</div>}

                    {p.isOnSale && p.salePrice && !outOfStock && (
                      <div className="zp-sale-badge">🔥 {pct}% OFF</div>
                    )}

                    {seller.official && !p.isOnSale && (
                      <div className="zp-official-badge">✅ Zenvy Official</div>
                    )}

                    {/* Image */}
                    <div className="zp-img" onClick={() => setQuickView(p)}>
                      {p.image && p.image !== "demo.jpg"
                        ? <img src={p.image} alt={p.name} />
                        : <span className="zp-emoji">{catIcon(p.category)}</span>
                      }
                      <div className="zp-quick-view">Quick View</div>
                    </div>

                    {/* Card body */}
                    <div className="zp-card-body">
                      <p className="zp-card-cat">{p.category || "General"}</p>
                      <h3 className="zp-card-name" onClick={() => setQuickView(p)}>{p.name}</h3>

                      <StarDisplay rating={p.rating || 0} count={p.numReviews || 0} />

                      <p className="zp-card-seller">
                        By <span className={seller.official ? "official" : ""}>{seller.text}</span>
                      </p>

                      <div className="zp-price-row">
                        <span className="zp-price">Rs. {Number(finalPrice).toLocaleString()}</span>
                        {p.isOnSale && p.salePrice ? (
                          <>
                            <span className="zp-orig-price">Rs. {Number(p.price).toLocaleString()}</span>
                            <span className="zp-discount-pct">{pct}% off</span>
                          </>
                        ) : null}
                      </div>

                      {finalPrice >= 2000 && <p className="zp-free-del">🚚 Free Delivery</p>}

                      <button
                        className="zp-review-btn"
                        onClick={() => { setReviewModal(p); setReviewRating(0); setReviewComment(""); }}
                      >
                        ⭐ Review
                      </button>

                      <button
                        className={`zp-add-btn ${isAdded ? "added" : ""} ${outOfStock ? "disabled" : ""}`}
                        onClick={() => handleAddToCart(p)}
                        disabled={outOfStock}
                      >
                        {outOfStock ? "Out of Stock" : isAdded ? "✓ Added!" : "Add to Cart"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="zp-footer">
          <div className="zp-footer-inner">
            <div className="zp-footer-brand">
              <span className="zp-logo-z">Z</span><span className="zp-logo-rest" style={{ color: "#fff" }}>envy</span>
              <p>Pakistan's trusted marketplace.</p>
            </div>
            <div className="zp-footer-links">
              <h4>Help</h4>
              <a href="#">FAQs</a>
              <a href="#">Returns</a>
              <a href="#">Track Order</a>
            </div>
            <div className="zp-footer-links">
              <h4>Company</h4>
              <a href="#">About Us</a>
              <a href="#">Sell on Zenvy</a>
              <a href="#">Careers</a>
            </div>
          </div>
          <p className="zp-footer-copy">© 2025 Zenvy. All rights reserved.</p>
        </footer>
      </div>
    </>
  );
}
