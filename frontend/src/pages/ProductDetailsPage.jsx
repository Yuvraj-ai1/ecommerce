import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api, { getAuthConfig } from "../api/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { formatCurrency } from "../utils/formatCurrency";

const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { refreshCart } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load product");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      await api.post(
        "/cart",
        { productId: product._id, quantity },
        getAuthConfig(user)
      );
      await refreshCart();
      navigate("/cart");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to add item to cart");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p className="status-message">Loading product details...</p>;
  }

  if (error && !product) {
    return <p className="status-message error-message">{error}</p>;
  }

  return (
    <section className="detail-layout">
      <img src={product.image} alt={product.name} className="detail-image" />

      <div className="detail-card">
        <span className="badge">{product.category}</span>
        <h1>{product.name}</h1>
        <p className="price-text">{formatCurrency(product.price)}</p>
        <p>{product.description}</p>
        <p className="subtle-text">In stock: {product.countInStock}</p>

        <div className="quantity-row">
          <label htmlFor="quantity">Quantity</label>
          <input
            id="quantity"
            type="number"
            min="1"
            max={product.countInStock}
            value={quantity}
            onChange={(event) => {
              const value = Number(event.target.value);

              if (Number.isNaN(value)) {
                return;
              }

              setQuantity(Math.min(Math.max(value, 1), product.countInStock || 1));
            }}
          />
        </div>

        {error && <p className="status-message error-message">{error}</p>}

        <button
          type="button"
          className="primary-button full-width"
          onClick={handleAddToCart}
          disabled={submitting || product.countInStock === 0}
        >
          {product.countInStock === 0
            ? "Out of Stock"
            : submitting
              ? "Adding..."
              : "Add to Cart"}
        </button>
      </div>
    </section>
  );
};

export default ProductDetailsPage;
