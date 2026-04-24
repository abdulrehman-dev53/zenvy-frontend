import { useEffect, useState, useCallback } from "react";
import { toast } from "react-toastify";
import {
  getAllUsers, blockUser, unblockUser,
  getPendingSellers, approveSeller, blockSeller,
  getAllProducts, deleteProduct,
  getAllOrders, updateOrderStatus,
  getAdminStats,
} from "../services/adminService";
import "../styles/admin.css";

// ─── CONFIG ───────────────────────────────────────────────────
const NAV_ITEMS = [
  { key: "stats",    label: "Dashboard",  icon: "📊" },
  { key: "users",    label: "Users",      icon: "👥" },
  { key: "sellers",  label: "Sellers",    icon: "🏪" },
  { key: "products", label: "Products",   icon: "📦" },
  { key: "orders",   label: "Orders",     icon: "🧾" },
];

const STATUS_OPTIONS = ["pending", "processing", "shipped", "delivered", "cancelled"];

const STAT_CARDS = (stats) => [
  { label: "Total Users",     val: stats.totalUsers,          icon: "👥", cls: "blue"   },
  { label: "Total Sellers",   val: stats.totalSellers,        icon: "🏪", cls: "amber"  },
  { label: "Pending Sellers", val: stats.totalPendingSellers, icon: "⏳", cls: "violet" },
  { label: "Total Products",  val: stats.totalProducts,       icon: "📦", cls: "green"  },
  { label: "Total Orders",    val: stats.totalOrders,         icon: "🧾", cls: "red"    },
  { label: "Revenue (PKR)",   val: `₨${(stats.totalRevenue||0).toLocaleString()}`, icon: "💰", cls: "yellow" },
];

// ─── BADGE HELPERS ────────────────────────────────────────────
const RoleBadge = ({ role }) => (
  <span className={`badge badge-${role}`}>{role}</span>
);

const StatusBadge = ({ status }) => (
  <span className={`badge badge-${status?.toLowerCase() || "pending"}`}>
    {status || "—"}
  </span>
);

// ─── MAIN COMPONENT ──────────────────────────────────────────
export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("stats");
  const [search,    setSearch]    = useState("");

  const [users,    setUsers]    = useState([]);
  const [sellers,  setSellers]  = useState([]);
  const [products, setProducts] = useState([]);
  const [orders,   setOrders]   = useState([]);
  const [stats,    setStats]    = useState({});
  const [loading,  setLoading]  = useState(false);

  // ── Fetch all data ──
  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [u, s, p, o, st] = await Promise.all([
        getAllUsers(), getPendingSellers(), getAllProducts(),
        getAllOrders(), getAdminStats(),
      ]);
      setUsers(u.data    || []);
      setSellers(s.data  || []);
      setProducts(p.data || []);
      setOrders(o.data   || []);
      setStats(st.data   || {});
    } catch {
      toast.error("Data load karne mein error aaya ❌");
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ── Action handlers ──
  const handleBlock   = async (id) => { await blockUser(id);   fetchAll(); toast.success("User blocked ✅"); };
  const handleUnblock = async (id) => { await unblockUser(id); fetchAll(); toast.success("User unblocked ✅"); };

  const handleApproveSeller = async (id) => { await approveSeller(id); fetchAll(); toast.success("Seller approved ✅"); };
  const handleBlockSeller   = async (id) => { await blockSeller(id);   fetchAll(); toast.success("Seller blocked ✅"); };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Product delete karna chahte hain?")) return;
    await deleteProduct(id);
    fetchAll();
    toast.success("Product deleted ✅");
  };

  const handleStatusChange = async (id, status) => {
    await updateOrderStatus(id, status);
    fetchAll();
    toast.success(`Order status: ${status} ✅`);
  };

  // ── Search filtering ──
  const q = search.toLowerCase().trim();

  const filteredUsers    = users.filter(u =>
    u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q) || u.role?.toLowerCase().includes(q)
  );
  const filteredSellers  = sellers.filter(s =>
    s.name?.toLowerCase().includes(q) || s.email?.toLowerCase().includes(q)
  );
  const filteredProducts = products.filter(p =>
    p.name?.toLowerCase().includes(q) || p.user?.name?.toLowerCase().includes(q)
  );
  const filteredOrders   = orders.filter(o =>
    o._id?.toLowerCase().includes(q) || o.user?.name?.toLowerCase().includes(q) || o.status?.toLowerCase().includes(q)
  );

  const searchableTabs = ["users", "sellers", "products", "orders"];

  return (
    <div className="admin-root">

      {/* ── SIDEBAR ── */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <span className="admin-logo">⚙ <span>Admin</span> Panel</span>
          <span className="admin-logo-sub">Control Panel</span>
        </div>
        <div className="admin-nav-list">
          {NAV_ITEMS.map(item => (
            <button
              key={item.key}
              className={`admin-nav-btn ${activeTab === item.key ? "active" : ""}`}
              onClick={() => { setActiveTab(item.key); setSearch(""); }}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </aside>

      {/* ── MAIN ── */}
      <main className="admin-main">

        {/* Page Header */}
        <div className="admin-page-header">
          <h1 className="admin-page-title">
            {NAV_ITEMS.find(i => i.key === activeTab)?.icon}{" "}
            {NAV_ITEMS.find(i => i.key === activeTab)?.label}
          </h1>
          <p className="admin-page-sub">
            {activeTab === "stats"    && "Platform ka high-level overview"}
            {activeTab === "users"    && `Saare registered users — Total: ${users.length}`}
            {activeTab === "sellers"  && `Pending seller requests — Total: ${sellers.length}`}
            {activeTab === "products" && `Saare product listings — Total: ${products.length}`}
            {activeTab === "orders"   && `Saare customer orders — Total: ${orders.length}`}
          </p>
        </div>

        {/* Search Bar */}
        {searchableTabs.includes(activeTab) && (
          <div className="admin-search-wrap">
            <input
              className="admin-search-input"
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        )}

        {loading && <p className="admin-loading">Loading...</p>}

        {/* ── STATS TAB ── */}
        {activeTab === "stats" && (
          <>
            <div className="admin-stats-grid">
              {STAT_CARDS(stats).map(({ label, val, icon, cls }) => (
                <div key={label} className="admin-stat-card">
                  <span className="admin-stat-icon">{icon}</span>
                  <div className={`admin-stat-val ${cls}`}>{val ?? "—"}</div>
                  <div className="admin-stat-label">{label}</div>
                </div>
              ))}
            </div>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>Metric</th><th>Value</th></tr>
                </thead>
                <tbody>
                  {STAT_CARDS(stats).map(({ label, val }) => (
                    <tr key={label}>
                      <td>{label}</td>
                      <td className="td-name">{val ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ── USERS TAB ── */}
        {activeTab === "users" && (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>#</th><th>Name</th><th>Email</th>
                  <th>Role</th><th>Status</th><th>Joined</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr><td colSpan={7} className="admin-empty-msg">Koi user nahi mila</td></tr>
                ) : filteredUsers.map((user, i) => (
                  <tr key={user._id}>
                    <td className="td-muted">{i + 1}</td>
                    <td className="td-name">{user.name}</td>
                    <td>{user.email}</td>
                    <td><RoleBadge role={user.role} /></td>
                    <td>
                      {user.isBlocked
                        ? <span className="badge badge-blocked">Blocked</span>
                        : <span className="badge badge-active">Active</span>}
                    </td>
                    <td className="td-muted">
                      {new Date(user.createdAt).toLocaleDateString("en-PK")}
                    </td>
                    <td>
                      {user.role !== "admin" && (
                        user.isBlocked
                          ? <button className="btn-unblock" onClick={() => handleUnblock(user._id)}>Unblock</button>
                          : <button className="btn-block"   onClick={() => handleBlock(user._id)}>Block</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── SELLERS TAB ── */}
        {activeTab === "sellers" && (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>#</th><th>Name</th><th>Email</th>
                  <th>Status</th><th>Registered</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSellers.length === 0 ? (
                  <tr><td colSpan={6} className="admin-empty-msg">Koi pending seller nahi hai 🎉</td></tr>
                ) : filteredSellers.map((seller, i) => (
                  <tr key={seller._id}>
                    <td className="td-muted">{i + 1}</td>
                    <td className="td-name">{seller.name}</td>
                    <td>{seller.email}</td>
                    <td><span className="badge badge-pending">Pending</span></td>
                    <td className="td-muted">
                      {new Date(seller.createdAt).toLocaleDateString("en-PK")}
                    </td>
                    <td>
                      <div className="td-actions">
                        <button className="btn-approve" onClick={() => handleApproveSeller(seller._id)}>Approve</button>
                        <button className="btn-block"   onClick={() => handleBlockSeller(seller._id)}>Block</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── PRODUCTS TAB ── */}
        {activeTab === "products" && (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>#</th><th>Product</th><th>Price</th>
                  <th>Stock</th><th>Seller</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length === 0 ? (
                  <tr><td colSpan={6} className="admin-empty-msg">Koi product nahi mila</td></tr>
                ) : filteredProducts.map((p, i) => (
                  <tr key={p._id}>
                    <td className="td-muted">{i + 1}</td>
                    <td className="td-name">{p.name}</td>
                    <td className="td-price">₨{p.price?.toLocaleString()}</td>
                    <td>
                      <span className={`badge ${p.stock > 0 ? "badge-instock" : "badge-outofstock"}`}>
                        {p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}
                      </span>
                    </td>
                    <td className="td-muted">{p.user?.name || "—"}</td>
                    <td>
                      <button className="btn-delete" onClick={() => handleDeleteProduct(p._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── ORDERS TAB ── */}
        {activeTab === "orders" && (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>#</th><th>Order ID</th><th>Customer</th>
                  <th>Total</th><th>Status</th><th>Update</th><th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.length === 0 ? (
                  <tr><td colSpan={7} className="admin-empty-msg">Koi order nahi mila</td></tr>
                ) : filteredOrders.map((order, i) => (
                  <tr key={order._id}>
                    <td className="td-muted">{i + 1}</td>
                    <td className="td-mono">{order._id?.slice(-8)}...</td>
                    <td className="td-name">{order.user?.name || "—"}</td>
                    <td className="td-price">₨{order.totalPrice?.toLocaleString() || "—"}</td>
                    <td><StatusBadge status={order.status} /></td>
                    <td>
                      <select
                        className="admin-select"
                        defaultValue={order.status}
                        onChange={e => handleStatusChange(order._id, e.target.value)}
                      >
                        {STATUS_OPTIONS.map(s => (
                          <option key={s} value={s}>
                            {s.charAt(0).toUpperCase() + s.slice(1)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="td-muted">
                      {new Date(order.createdAt).toLocaleDateString("en-PK")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </main>
    </div>
  );
}
