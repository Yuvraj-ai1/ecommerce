import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api/api";
import ProductCard from "../components/ProductCard";

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(["All"]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchInput, setSearchInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const searchTerm = searchParams.get("search") || "";

  useEffect(() => {
    setSearchInput(searchTerm);
  }, [searchTerm]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await api.get("/products/categories");
        setCategories(data);
      } catch (err) {
        setCategories(["All"]);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");
        const query = new URLSearchParams();

        if (searchTerm) {
          query.set("keyword", searchTerm);
        }

        if (selectedCategory && selectedCategory !== "All") {
          query.set("category", selectedCategory);
        }

        const { data } = await api.get(`/products?${query.toString()}`);
        setProducts(data);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to fetch products");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchTerm, selectedCategory]);

  const handleSearch = (event) => {
    event.preventDefault();
    const nextParams = new URLSearchParams();

    if (searchInput.trim()) {
      nextParams.set("search", searchInput.trim());
    }

    setSearchParams(nextParams);
  };

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="section-header">
          <div>
            <span className="eyebrow">All Products</span>
            <h1>Find products by search or category</h1>
          </div>
          <span className="subtle-text">{products.length} items found</span>
        </div>

        <form className="filter-bar" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search by product name"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        <div className="category-row">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={selectedCategory === category ? "chip active-chip" : "chip"}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      {loading && <p className="status-message">Loading products...</p>}
      {error && <p className="status-message error-message">{error}</p>}

      {!loading && !error && (
        <div className="product-grid">
          {products.length > 0 ? (
            products.map((product) => <ProductCard key={product._id} product={product} />)
          ) : (
            <div className="empty-state">
              <h3>No products matched your filters</h3>
              <p>Try a different search keyword or switch back to the All category.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductsPage;
