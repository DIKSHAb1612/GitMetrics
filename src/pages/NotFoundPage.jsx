// NotFoundPage.jsx — Fallback 404 route component

import { Link } from 'react-router-dom';
import './NotFoundPage.css';

function NotFoundPage() {
  return (
    <div className="not-found-container glass-card fade-in">
      <span className="not-found-code">404</span>
      <h1 className="not-found-title">Page Not Found</h1>
      <p className="not-found-text">
        The route you requested could not be found. Please check the URL or return to the main dashboard.
      </p>
      <div className="not-found-actions">
        <Link to="/" className="btn-primary">
          🏠 Return to Dashboard
        </Link>
        <Link to="/repositories" className="btn-secondary">
          📦 Explore Repositories
        </Link>
      </div>
    </div>
  );
}

export default NotFoundPage;
