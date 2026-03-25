import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { getAuthConfig } from "../api/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { formatCurrency } from "../utils/formatCurrency";

const CartPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { refreshCart } = useCart();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCart = async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await api.get("/cart", getAuthConfig(user));
      setCart(data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load cart");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const updateQuantity = async (productId, quantity) => {
    try {
      await api.put(`/cart/${productId}`, { quantity }, getAuthConfig(user));
      await refreshCart();
      fetchCart();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update cart");
    }
  };

  const removeItem = async (productId) => {
    try {
      await api.delete(`/cart/${productId}`, getAuthConfig(user));
      await refreshCart();
      fetchCart();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to remove item");
    }
  };

  if (loading) {
    return <p className="status-message">Loading cart...</p>;
  }

  if (error && !cart) {
    return <p className="status-message error-message">{error}</p>;
  }

  return (
    <div className="page-stack">
      <section className="section-header">
        <div>
          <span className="eyebrow">Cart</span>
          <h1>Your selected items</h1>
        </div>
      </section>

      {error && <p className="status-message error-message">{error}</p>}

      {!cart?.items?.length ? (
        <div className="empty-state">
          <h3>Your cart is empty</h3>
          <p>Add products from the catalog to continue.</p>
          <Link to="/products" className="primary-button">
            Go to Products
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.items.map((item) => (
              <article className="cart-item" key={item.product}>
                <img src={item.image} alt={item.name} />
                <div className="cart-item-info">
                  <h3>{item.name}</h3>
                  <p>{formatCurrency(item.price)}</p>
                  <div className="quantity-actions">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.product, item.quantity - 1)}
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.product, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  className="danger-button"
                  onClick={() => removeItem(item.product)}
                >
                  Remove
                </button>
              </article>
            ))}
          </div>

          <aside className="summary-card">
            <h2>Order Summary</h2>
            <div className="summary-row">
              <span>Total Items</span>
              <strong>{cart.totalItems}</strong>
            </div>
            <div className="summary-row">
              <span>Total Price</span>
              <strong>{formatCurrency(cart.totalPrice)}</strong>
            </div>
            <button
              type="button"
              className="primary-button full-width"
              onClick={() => navigate("/checkout")}
            >
              Proceed to Checkout
            </button>
          </aside>
        </div>
      )}
    </div>
  );
};

export default CartPage;
