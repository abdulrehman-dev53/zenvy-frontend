import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Products from "./pages/Product";
import Cart from "./pages/Cart";
import OrderPage from "./pages/OrderPage";
import Admin from "./pages/Admin";
import Login from "./pages/Login";
import SellerDashboard from "./pages/SellerDashboard";
import CheckoutPage from "./pages/CheckoutPage";
import MyOrders from "./pages/MyOrders"; // ✅ import
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import { AdminRoute, PrivateRoute } from "./components/Protectedroute";
import "./styles/style.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
const globalStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&display=swap');
  *, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }
  html, body, #root {
    min-height: 100%;
    background: #FFFFFF;
    color: #0F172A;
    font-family: 'Inter', sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  a {
    text-decoration: none;
    color: inherit;
  }

  button {
    font-family: 'Inter', sans-serif;
    border: none;
    cursor: pointer;
  }

  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: #F1F5F9; }
  ::-webkit-scrollbar-thumb { background: #CBD5F5; border-radius: 6px; }
  ::-webkit-scrollbar-thumb:hover { background: #0EA5E9; }
`;

export default function App() {
  return (
    <>
      <style>{globalStyles}</style>

      <CartProvider>
        <AuthProvider>
          <Router>
            <Navbar />
            <Routes>
              <Route path="/"                 element={<Login />} />
              <Route path="/products"         element={<Products />} />
              <Route path="/login"            element={<Login />} />
              <Route path="/cart"             element={<PrivateRoute><Cart /></PrivateRoute>} />
              <Route path="/checkout"         element={<PrivateRoute><CheckoutPage /></PrivateRoute>} />  {/* ✅ */}
              <Route path="/order/:id"        element={<PrivateRoute><OrderPage /></PrivateRoute>} />     {/* ✅ */}
              <Route path="/seller-dashboard" element={<PrivateRoute><SellerDashboard /></PrivateRoute>} />
              <Route path="/myorders" element={<PrivateRoute><MyOrders /></PrivateRoute>} />
              <Route path="/admin"            element={<AdminRoute><Admin /></AdminRoute>} />
            </Routes>
            <ToastContainer position="top-right" autoClose={3000} />
          </Router>
        </AuthProvider>
      </CartProvider>
    </>
  );
}