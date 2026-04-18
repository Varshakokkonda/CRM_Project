import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { username, password });
      const { token, username: uname, role } = response.data;

      // Changed: store the user role from the backend so the UI can enforce role-based access.
      login(token, uname, role);
      navigate('/');
    } catch (err) {
      // Changed: distinguish between bad credentials and backend/database connectivity issues.
      if (!err.response) {
        setError('Cannot reach the backend server at the moment. Make sure the backend is running and connected to the database.');
      } else if (err.response.status === 401) {
        setError('Invalid username or password.');
      } else {
        setError(err.response.data?.message || 'Login failed. Please check the backend server and database connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-cloud login-cloud-left" aria-hidden="true" />
      <div className="login-cloud login-cloud-right" aria-hidden="true" />

      <section className="login-card-shell">
        <div className="login-brand-badge" aria-hidden="true">CF</div>

        <div className="login-panel-copy">
          <span className="login-welcome"><h2>ClientFlow CRM</h2></span>
          <h6>Welcome Back!</h6>
        </div>

        {error && (
          <div className="alert alert-danger py-2">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="mb-3">
            <label className="form-label fw-semibold">Username</label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label fw-semibold mb-1">Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn login-submit-btn w-100"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </section>
    </div>
  );
};

export default Login;
