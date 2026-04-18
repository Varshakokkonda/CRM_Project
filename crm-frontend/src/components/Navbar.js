import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-3">
      <Link className="navbar-brand fw-bold" to="/">
        {/* Changed: removed corrupted symbol from the brand label. */}
        CRM System
      </Link>

      <button
        className="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#navbarNav"
      >
        <span className="navbar-toggler-icon"></span>
      </button>

      <div className="collapse navbar-collapse" id="navbarNav">
        <ul className="navbar-nav me-auto">
          <li className="nav-item">
            <Link className="nav-link" to="/">Dashboard</Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link" to="/customers">Customers</Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link" to="/leads">Leads</Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link" to="/interactions">Interactions</Link>
          </li>
        </ul>

        <ul className="navbar-nav">
          <li className="nav-item">
            <span className="nav-link text-light">
              {/* Changed: show the active role so role-based access is visible in the UI. */}
              User: {user?.username} ({user?.role})
            </span>
          </li>
          <li className="nav-item">
            <button className="btn btn-outline-danger btn-sm ms-2" onClick={handleLogout}>
              Logout
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
