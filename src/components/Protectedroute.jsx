import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Sirf admin access kar sakta hai
export const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ color: "#fff", padding: "2rem" }}>Loading...</div>;
  if (!user || user.role !== "admin") return <Navigate to="/login" replace />;
  return children;
};

// Login hona zaroori hai
export const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ color: "#fff", padding: "2rem" }}>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};
