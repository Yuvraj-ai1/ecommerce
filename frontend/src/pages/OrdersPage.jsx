import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api, { getAuthConfig } from "../api/api";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "../utils/formatCurrency";

const OrdersPage = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const placedOrderId = searchParams.get("placed");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await api.get("/orders/my-orders", getAuthConfig(user));
        setOrders(data);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to fetch orders");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return <p className="status-message">Loading orders...</p>;
  }

  return (
    <div className="page-stack">
      <section className="section-header">
        <div>
          <span className="eyebrow">Orders</span>
          <h1>Your recent purchases</h1>
        </div>
      </section>

      {placedOrderId && (
        <p className="status-message success-message">
          Order placed successfully. Order ID: {placedOrderId}
        </p>
      )}

      {error && <p className="status-message error-message">{error}</p>}

      {!orders.length ? (
        <div className="empty-state">
          <h3>No orders yet</h3>
          <p>Your placed orders will appear here after checkout.</p>
        </div>
      ) : (
        <div className="order-grid">
          {orders.map((order) => (
            <article className="order-card" key={order._id}>
              <div className="order-card-header">
                <div>
                  <h3>Order #{order._id.slice(-6).toUpperCase()}</h3>
                  <p>{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <span className="badge">{order.status}</span>
              </div>

              {order.items.map((item) => (
                <div className="summary-row" key={item.product}>
                  <span>
                    {item.name} x {item.quantity}
                  </span>
                  <strong>{formatCurrency(item.price * item.quantity)}</strong>
                </div>
              ))}

              <div className="summary-row summary-total">
                <span>Total Amount</span>
                <strong>{formatCurrency(order.totalAmount)}</strong>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
