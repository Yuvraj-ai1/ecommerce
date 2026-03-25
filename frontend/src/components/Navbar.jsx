import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [keyword, setKeyword] = useState("");

  useEffect(() => {
    if (location.pathname === "/products") {
      const params = new URLSearchParams(location.search);
      setKeyword(params.get("search") || "");
      return;
    }

    setKeyword("");
  }, [location]);

  const handleSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();

    if (keyword.trim()) {
      params.set("search", keyword.trim());
    }

    navigate(`/products${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <header className="navbar">
      <div className="container navbar-content">
        <div className="navbar-top">
          <Link to="/" className="logo">
            CampusCart
          </Link>

          <form className="nav-search" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search products"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
            />
            <button type="submit">Search</button>
          </form>

          <div className="nav-actions">
            {user ? (
              <button type="button" className="link-button auth-button" onClick={logout}>
                Logout
              </button>
            ) : (
              <>
                <NavLink to="/login" className="secondary-button">
                  Login
                </NavLink>
                <NavLink to="/register" className="primary-button">
                  Register
                </NavLink>
              </>
            )}
          </div>
        </div>

        <nav className="nav-links">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/products">Products</NavLink>
          <NavLink to="/cart">Cart ({cartCount})</NavLink>
          {user && <NavLink to="/orders">Orders</NavLink>}
          {user?.isAdmin && <NavLink to="/admin">Admin</NavLink>}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
