import { createContext, useContext, useState, useCallback } from "react";
import { useCart } from "./CartContext"; // apna actual path fix karo

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const { onLogin, onLogout } = useCart(); // cart sync functions

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("zenvyUser");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState((
    
  ) => localStorage.getItem("token") || null);

  // ── Login: user + token save karo, phir cart sync
  const login = useCallback(async (userData, tokenValue) => {
    setUser(userData);
    setToken(tokenValue);
    localStorage.setItem("zenvyUser", JSON.stringify(userData));
    localStorage.setItem("token", tokenValue);

    // Cart sync — localStorage items backend mein merge honge
    await onLogin();
  }, [onLogin]);

  // ── Logout: sab clear karo
  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("zenvyUser");
    localStorage.removeItem("token");

    // Cart bhi clear karo
    onLogout();
  }, [onLogout]);

  const isLoggedIn = !!token;
  const isAdmin    = user?.role === "admin";
  const isSeller   = user?.role === "seller";
  const isCustomer = user?.role === "customer";

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isLoggedIn, isAdmin, isSeller, isCustomer }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
