import { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "../services/apiService"; // apna actual path fix karo

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("zenvyCart")) || [];
    } catch {
      return [];
    }
  });

  // localStorage sync (guest mode)
  useEffect(() => {
    localStorage.setItem("zenvyCart", JSON.stringify(cart));
  }, [cart]);

  // ── Backend se cart fetch karo (logged in user)
  const fetchBackendCart = useCallback(async () => {
    try {
      const res = await api.get("/cart");
      const backendItems = res.data.data?.cartItems || [];

      // Backend items ko local format mein convert karo
      const converted = backendItems.map((i) => ({
        _id: i.product,
        name: i.name,
        price: i.price,
        image: i.image,
        qty: i.quantity,
        countInStock: 999, // backend se nahi aa raha, safe default
        isOnSale: false,
        salePrice: null,
      }));

      setCart(converted);
    } catch (err) {
      console.error("Backend cart fetch failed:", err);
    }
  }, []);

  // ── localStorage cart ko backend mein sync karo (login pe)
  const syncCartToBackend = useCallback(async (localCart) => {
    try {
      // Pehle backend cart clear karo
      await api.post("/cart/clear");

      // Phir local items ek ek kar ke add karo
      for (const item of localCart) {
        await api.post("/cart/add", {
          productId: item._id,
          quantity: item.qty,
        });
      }

      // Ab backend se fresh cart fetch karo
      await fetchBackendCart();
    } catch (err) {
      console.error("Cart sync failed:", err);
    }
  }, [fetchBackendCart]);

  // ── Login hone pe call karo (AuthContext se)
  const onLogin = useCallback(async () => {
    const localCart = (() => {
      try {
        return JSON.parse(localStorage.getItem("zenvyCart")) || [];
      } catch {
        return [];
      }
    })();

    if (localCart.length > 0) {
      // Local items hain — backend mein merge karo
      await syncCartToBackend(localCart);
    } else {
      // Local cart empty — backend se fetch karo
      await fetchBackendCart();
    }
  }, [syncCartToBackend, fetchBackendCart]);

  // ── Logout hone pe call karo (AuthContext se)
  const onLogout = useCallback(() => {
    setCart([]);
    localStorage.removeItem("zenvyCart");
  }, []);

  // ── Add to cart
  const addToCart = async (product) => {
    if (product.countInStock === 0) return false;

    const token = localStorage.getItem("token");

    if (token) {
      // Logged in — backend pe add karo
      try {
        await api.post("/cart/add", { productId: product._id, quantity: 1 });
        await fetchBackendCart();
      } catch (err) {
        console.error("Add to cart failed:", err);
        return false;
      }
    } else {
      // Guest — localStorage mein add karo
      setCart((prev) => {
        const exists = prev.find((i) => i._id === product._id);
        if (exists) {
          return prev.map((i) =>
            i._id === product._id ? { ...i, qty: i.qty + 1 } : i
          );
        }
        return [...prev, { ...product, qty: 1 }];
      });
    }

    return true;
  };

  // ── Remove from cart
  const removeFromCart = async (id) => {
    const token = localStorage.getItem("token");

    if (token) {
      try {
        await api.post("/cart/remove", { productId: id });
        await fetchBackendCart();
      } catch (err) {
        console.error("Remove failed:", err);
      }
    } else {
      setCart((prev) => prev.filter((i) => i._id !== id));
    }
  };

  // ── Update quantity
  const updateQty = async (id, qty) => {
    if (qty <= 0) return removeFromCart(id);

    const token = localStorage.getItem("token");

    if (token) {
      try {
        // Backend mein qty update ka seedha route nahi hai
        // toh remove karke dobara add karte hain
        await api.post("/cart/remove", { productId: id });
        await api.post("/cart/add", { productId: id, quantity: qty });
        await fetchBackendCart();
      } catch (err) {
        console.error("Update qty failed:", err);
      }
    } else {
      setCart((prev) =>
        prev.map((i) => (i._id === id ? { ...i, qty } : i))
      );
    }
  };

  // ── Clear cart
  const clearCart = async () => {
    const token = localStorage.getItem("token");

    if (token) {
      try {
        await api.post("/cart/clear");
      } catch (err) {
        console.error("Clear failed:", err);
      }
    }

    setCart([]);
    localStorage.removeItem("zenvyCart");
  };

  // ── Totals
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => {
    const price = i.isOnSale && i.salePrice ? i.salePrice : i.price;
    return s + price * i.qty;
  }, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQty,
        clearCart,
        cartCount,
        cartTotal,
        onLogin,   // AuthContext mein use karo
        onLogout,  // AuthContext mein use karo
        fetchBackendCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
