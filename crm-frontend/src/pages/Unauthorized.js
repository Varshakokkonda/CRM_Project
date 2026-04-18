import React from 'react';
import { Link } from 'react-router-dom';

const Unauthorized = () => {
  return (
    <div className="container py-5">
      <div className="card shadow-sm mx-auto" style={{ maxWidth: '540px' }}>
        <div className="card-body p-4">
          <h3 className="fw-bold mb-3">Access Restricted</h3>
          <p className="text-muted mb-3">
            You are signed in, but your role does not have permission to open this page.
          </p>
          {/* Changed: give users a clear way back after a role-based redirect. */}
          <Link to="/" className="btn btn-dark">Go to Dashboard</Link>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;
