import { useEffect, useState } from "react";
import api, { getAuthConfig } from "../api/api";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "../utils/formatCurrency";

const emptyForm = {
  name: "",
  category: "",
  price: "",
  image: "",
  countInStock: "",
  description: "",
  featured: false
};

const AdminDashboard = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await api.get("/products");
      setProducts(data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to fetch products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      const payload = {
        ...formData,
        price: Number(formData.price),
        countInStock: Number(formData.countInStock)
      };

      if (editingId) {
        await api.put(`/products/${editingId}`, payload, getAuthConfig(user));
      } else {
        await api.post("/products", payload, getAuthConfig(user));
      }

      resetForm();
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save product");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setFormData({
      name: product.name,
      category: product.category,
      price: product.price,
      image: product.image,
      countInStock: product.countInStock,
      description: product.description,
      featured: product.featured
    });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Delete this product?");

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/products/${id}`, getAuthConfig(user));
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete product");
    }
  };

  return (
    <div className="admin-layout">
      <section className="panel">
        <div className="section-header">
          <div>
            <span className="eyebrow">Admin Panel</span>
            <h1>{editingId ? "Edit product" : "Add a new product"}</h1>
          </div>
        </div>

        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <input
              type="text"
              name="name"
              placeholder="Product name"
              value={formData.name}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="category"
              placeholder="Category"
              value={formData.category}
              onChange={handleChange}
              required
            />
            <input
              type="number"
              name="price"
              placeholder="Price"
              value={formData.price}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="image"
              placeholder="Image URL"
              value={formData.image}
              onChange={handleChange}
              required
            />
            <input
              type="number"
              name="countInStock"
              placeholder="Stock"
              value={formData.countInStock}
              onChange={handleChange}
              required
            />
            <label className="checkbox-row">
              <input
                type="checkbox"
                name="featured"
                checked={formData.featured}
                onChange={handleChange}
              />
              Featured on home page
            </label>
          </div>

          <textarea
            name="description"
            placeholder="Product description"
            rows="5"
            value={formData.description}
            onChange={handleChange}
            required
          />

          {error && <p className="status-message error-message">{error}</p>}

          <div className="button-row">
            <button type="submit" className="primary-button" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Update Product" : "Add Product"}
            </button>
            {editingId && (
              <button type="button" className="secondary-button" onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="panel">
        <div className="section-header">
          <div>
            <span className="eyebrow">Manage Products</span>
            <h2>Current inventory</h2>
          </div>
          <span className="subtle-text">{products.length} products</span>
        </div>

        {loading ? (
          <p className="status-message">Loading products...</p>
        ) : (
          <div className="admin-product-grid">
            {products.map((product) => (
              <article className="admin-product-card" key={product._id}>
                <img src={product.image} alt={product.name} />
                <div>
                  <h3>{product.name}</h3>
                  <p>{product.category}</p>
                  <strong>{formatCurrency(product.price)}</strong>
                </div>
                <div className="button-row">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => handleEdit(product)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="danger-button"
                    onClick={() => handleDelete(product._id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminDashboard;
