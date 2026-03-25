import { createContext, useContext, useEffect, useState } from "react";
import api, { getAuthConfig } from "../api/api";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartCount, setCartCount] = useState(0);

  const refreshCart = async () => {
    if (!user) {
      setCartCount(0);
      return;
    }

    try {
      const { data } = await api.get("/cart", getAuthConfig(user));
      setCartCount(data.totalItems || 0);
    } catch (error) {
      setCartCount(0);
    }
  };

  useEffect(() => {
    refreshCart();
  }, [user]);

  return (
    <CartContext.Provider value={{ cartCount, refreshCart }}>
      {children}
    </CartContext.Provider>
  );
};

const useCart = () => useContext(CartContext);

export { CartProvider, useCart };
