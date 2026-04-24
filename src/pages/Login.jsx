import { useState } from "react";
import { motion } from "framer-motion";
import { useParams, useNavigate } from "react-router-dom";
import { registerUser, loginUser } from "../services/authService";
import { useAuth } from "../context/AuthContext";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../styles/login.css";

export default function Login() {
  const { role } = useParams();
  const navigate  = useNavigate();
  const { login } = useAuth();

  const [isRegister, setIsRegister] = useState(false);

  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    password: "",
    role: role || "customer",
  });

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  // ── Register ──────────────────────────────────────────────
  const handleRegisterChange = (e) =>
    setRegisterData({ ...registerData, [e.target.name]: e.target.value });

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await registerUser(registerData);
      const { token, ...userData } = res.data;
      login(userData, token);
      toast.success("Registration Successful ✅");
      setIsRegister(false);
      if (userData.role === "seller")      navigate("/seller-dashboard");
      else if (userData.role === "admin")  navigate("/admin");
      else                                 navigate("/products");
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration Failed ❌");
    }
  };

  // ── Login ─────────────────────────────────────────────────
  const handleLoginChange = (e) =>
    setLoginData({ ...loginData, [e.target.name]: e.target.value });

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await loginUser(loginData);
      const { token, ...userData } = res.data;
      login(userData, token);
      toast.success("Login Successful ✅");
      if (userData.role === "admin")       navigate("/admin");
      else if (userData.role === "seller") navigate("/seller-dashboard");
      else                                 navigate("/products");
    } catch (error) {
      toast.error(error.response?.data?.message || "Login Failed ❌");
    }
  };

  return (
    <>
      <div className="login-page">
        <div className="login-bg" />

        <div className="login-card">
          <motion.div
            className="card-inner"
            animate={{ rotateY: isRegister ? 180 : 0 }}
            transition={{ duration: 1.5, type: "spring", stiffness: 50 }}
          >
            {/* ── Front: Login ── */}
            <div className="card-face card-front">
              <div className="login-logo">
                Zenvy<span>.</span>
              </div>
              <div className="login-tagline">Your mindful shopping companion</div>
              <div className="login-title">Welcome back</div>

              <form onSubmit={handleLoginSubmit}>
                <div className="field">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={loginData.email}
                    onChange={handleLoginChange}
                    placeholder="you@example.com"
                  />
                </div>
                <div className="field">
                  <label>Password</label>
                  <input
                    type="password"
                    name="password"
                    value={loginData.password}
                    onChange={handleLoginChange}
                    placeholder="••••••••"
                  />
                </div>
                <button className="login-btn" type="submit">Sign In →</button>
              </form>

              <div className="toggle-text">
                New to Zenvy?{" "}
                <span className="toggle-link" onClick={() => setIsRegister(true)}>
                  Create account
                </span>
              </div>
            </div>

            {/* ── Back: Register ── */}
            <div className="card-face card-back">
              <div className="login-logo">
                Zenvy<span>.</span>
              </div>
              <div className="login-tagline">Your mindful shopping companion</div>
              <div className="login-title">Create account</div>

              <form onSubmit={handleRegisterSubmit}>
                <div className="field">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={registerData.name}
                    onChange={handleRegisterChange}
                    placeholder="Jane Smith"
                  />
                </div>
                <div className="field">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={registerData.email}
                    onChange={handleRegisterChange}
                    placeholder="you@example.com"
                  />
                </div>
                <div className="field">
                  <label>Password</label>
                  <input
                    type="password"
                    name="password"
                    value={registerData.password}
                    onChange={handleRegisterChange}
                    placeholder="••••••••"
                  />
                </div>
                <div className="field">
                  <label>Register as</label>
                  <select
                    name="role"
                    value={registerData.role}
                    onChange={handleRegisterChange}
                    className="styled-select"
                  >
                    <option value="customer">👤 Customer</option>
                    <option value="seller">🏪 Seller</option>
                  </select>
                </div>
                <button className="login-btn" type="submit">Create Account →</button>
              </form>

              <div className="toggle-text">
                Already have an account?{" "}
                <span className="toggle-link" onClick={() => setIsRegister(false)}>
                  Sign in
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
      <ToastContainer />
    </>
  );
}
