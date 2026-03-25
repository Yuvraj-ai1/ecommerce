import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import ProductCard from "../components/ProductCard";

const HomePage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        const { data } = await api.get("/products?featured=true");
        setFeaturedProducts(data);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load products");
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedProducts();
  }, []);

  return (
    <div className="page-stack">
      <section>
        <div className="section-header">
          <div>
            <span className="eyebrow">Featured Products</span>
            <h2>Popular picks for the homepage</h2>
          </div>
          <Link to="/products" className="text-link">
            View all products
          </Link>
        </div>

        {loading && <p className="status-message">Loading featured products...</p>}
        {error && <p className="status-message error-message">{error}</p>}

        {!loading && !error && (
          <div className="product-grid">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;
