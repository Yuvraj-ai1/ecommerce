import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { getAuthConfig } from "../api/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { formatCurrency } from "../utils/formatCurrency";

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { refreshCart } = useCart();
  const [cart, setCart] = useState(null);
  const [formData, setFormData] = useState({
    fullName: user?.name || "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    paymentMethod: "Cash on Delivery"
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const { data } = await api.get("/cart", getAuthConfig(user));
        setCart(data);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load checkout details");
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      const payload = {
        shippingAddress: {
          fullName: formData.fullName,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          postalCode: formData.postalCode
        },
        paymentMethod: formData.paymentMethod
      };

      const { data } = await api.post("/orders", payload, getAuthConfig(user));
      await refreshCart();
      navigate(`/orders?placed=${data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to place order");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p className="status-message">Loading checkout...</p>;
  }

  if (error && !cart) {
    return <p className="status-message error-message">{error}</p>;
  }

  if (!cart?.items?.length) {
    return (
      <div className="empty-state">
        <h3>Your cart is empty</h3>
        <p>Add items before continuing to checkout.</p>
      </div>
    );
  }

  return (
    <div className="checkout-layout">
      <form className="panel" onSubmit={handleSubmit}>
        <div className="section-header">
          <div>
            <span className="eyebrow">Checkout</span>
            <h1>Enter your delivery details</h1>
          </div>
        </div>

        <div className="form-grid">
          <input
            type="text"
            name="fullName"
            placeholder="Full name"
            value={formData.fullName}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="phone"
            placeholder="Phone number"
            value={formData.phone}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="address"
            placeholder="Street address"
            value={formData.address}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="city"
            placeholder="City"
            value={formData.city}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="postalCode"
            placeholder="Postal code"
            value={formData.postalCode}
            onChange={handleChange}
            required
          />
          <select
            name="paymentMethod"
            value={formData.paymentMethod}
            onChange={handleChange}
          >
            <option>Cash on Delivery</option>
            <option>UPI Demo Payment</option>
            <option>Card Demo Payment</option>
          </select>
        </div>

        {error && <p className="status-message error-message">{error}</p>}

        <button type="submit" className="primary-button" disabled={submitting}>
          {submitting ? "Placing Order..." : "Place Order"}
        </button>
      </form>

      <aside className="summary-card">
        <h2>Payment Summary</h2>
        {cart.items.map((item) => (
          <div className="summary-row" key={item.product}>
            <span>
              {item.name} x {item.quantity}
            </span>
            <strong>{formatCurrency(item.price * item.quantity)}</strong>
          </div>
        ))}
        <div className="summary-row summary-total">
          <span>Total</span>
          <strong>{formatCurrency(cart.totalPrice)}</strong>
        </div>
      </aside>
    </div>
  );
};

export default CheckoutPage;
