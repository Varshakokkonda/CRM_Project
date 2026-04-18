import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import CustomerForm from './pages/CustomerForm';
import Leads from './pages/Leads';
import Interactions from './pages/Interactions';
import Unauthorized from './pages/Unauthorized';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

function AppContent() {
  const { user } = useAuth();
  return (
    <>
      {user && <Navbar />}
      <div className={user ? "main-content" : ""}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/customers" element={<PrivateRoute><Customers /></PrivateRoute>} />
          <Route path="/customers/add" element={<PrivateRoute allowedRoles={['ADMIN', 'SALES']}><CustomerForm /></PrivateRoute>} />
          <Route path="/customers/edit/:id" element={<PrivateRoute allowedRoles={['ADMIN']}><CustomerForm /></PrivateRoute>} />
          <Route path="/leads" element={<PrivateRoute><Leads /></PrivateRoute>} />
          <Route path="/interactions" element={<PrivateRoute><Interactions /></PrivateRoute>} />
          <Route path="/unauthorized" element={<PrivateRoute><Unauthorized /></PrivateRoute>} />
        </Routes>
      </div>
    </>
  );
}

export default App;
