import { Link } from "react-router-dom";
import { formatCurrency } from "../utils/formatCurrency";

const ProductCard = ({ product }) => {
  return (
    <article className="product-card">
      <img src={product.image} alt={product.name} className="product-image" />
      <div className="product-card-body">
        <span className="badge">{product.category}</span>
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <div className="product-card-footer">
          <strong>{formatCurrency(product.price)}</strong>
          <Link to={`/products/${product._id}`} className="primary-button">
            View
          </Link>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
