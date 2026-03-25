import { Link } from "react-router-dom";

const NotFoundPage = () => {
  return (
    <div className="empty-state">
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to="/" className="primary-button">
        Back to Home
      </Link>
    </div>
  );
};

export default NotFoundPage;
