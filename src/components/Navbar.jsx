// src/components/NavbarAndRoutes.jsx
import { Link, useLocation, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar({ cartCount = 0 }) {
  const location = useLocation();

  // Hide navbar on home & login
  if (location.pathname === "/" || location.pathname === "/login") {
    return null;
  }

  const navStyle = {
    position: "sticky",
    top: 0,
    zIndex: 100,
    background: "#0F172A", // Dark Blue
    borderBottom: "1px solid #1E293B",
    padding: "0 2rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    height: "64px",
    fontFamily: "'Inter', sans-serif",
  };

  const logoStyle = {
    fontSize: "1.6rem",
    fontWeight: 600,
    color: "#FFFFFF",
    textDecoration: "none",
  };

  const linkStyle = (active) => ({
    color: active ? "#FFFFFF" : "#CBD5F5",
    fontSize: "0.9rem",
    fontWeight: 500,
    padding: "0.5rem 1rem",
    borderRadius: "6px",
    textDecoration: "none",
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    background: active ? "#1E293B" : "transparent",
  });

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&display=swap');

        .nav-link:hover {
          background: #1E293B;
          color: #FFFFFF !important;
        }

        .badge {
          background: #0EA5E9;
          color: white;
          font-size: 0.65rem;
          font-weight: 600;
          min-width: 18px;
          height: 18px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
      `}</style>

      <nav style={navStyle}>
        <Link to="/" style={logoStyle}>Zenvy</Link>

        <div style={{ display: "flex", gap: "6px" }}>
          <Link to="/products" className="nav-link" style={linkStyle(isActive("/products"))}>
            Products
          </Link>

          <Link to="/cart" className="nav-link" style={linkStyle(isActive("/cart"))}>
            Cart {cartCount > 0 && <span className="badge">{cartCount}</span>}
          </Link>

          <Link to="/orders" className="nav-link" style={linkStyle(isActive("/orders"))}>
            Orders
          </Link>

          <Link to="/admin" className="nav-link" style={linkStyle(isActive("/admin"))}>
            Admin
          </Link>

          <Link to="/login" className="nav-link" style={linkStyle(isActive("/login"))}>
            Login
          </Link>
        </div>
      </nav>
    </>
  );
}

// ✅ Route Guards
export const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading)
    return <div style={{ padding: "2rem" }}>Loading...</div>;

  if (!user || user.role !== "admin")
    return <Navigate to="/login" replace />;

  return children;
};

export const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading)
    return <div style={{ padding: "2rem" }}>Loading...</div>;

  if (!user)
    return <Navigate to="/login" replace />;

  return children;
};