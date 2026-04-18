import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();

  // Changed: centralize auth guarding here so every protected page behaves the same.
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Changed: redirect authenticated users away from routes their role is not allowed to access.
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default PrivateRoute;
