import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user, canAddData } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch dashboard stats from backend
    const fetchStats = async () => {
      try {
        const response = await api.get('/dashboard/stats');
        setStats(response.data);
      } catch (err) {
        console.error('Failed to load stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="text-center mt-5">Loading dashboard...</div>;

  const cards = [
    // Changed: replaced corrupted icon text with plain ASCII labels so the UI renders consistently.
    { label: 'Total Customers', value: stats?.totalCustomers ?? 0, icon: 'CU', color: 'primary' },
    { label: 'Total Leads', value: stats?.totalLeads ?? 0, icon: 'LD', color: 'warning' },
    { label: 'Converted Leads', value: stats?.convertedLeads ?? 0, icon: 'OK', color: 'success' },
    { label: 'Total Interactions', value: stats?.totalInteractions ?? 0, icon: 'IN', color: 'info' },
    { label: 'New Leads', value: stats?.newLeads ?? 0, icon: 'NW', color: 'secondary' },
    { label: 'Contacted Leads', value: stats?.contactedLeads ?? 0, icon: 'CT', color: 'danger' },
  ];

  const conversionRate = stats?.totalLeads > 0
    ? ((stats?.convertedLeads / stats?.totalLeads) * 100).toFixed(1)
    : 0;

  return (
    <div className="container-fluid py-4">
      <h3 className="mb-4 fw-bold">CRM Dashboard</h3>

      {/* Changed: make it clear that every role can see dashboard stats, while actions depend on role. */}
      {!canAddData && (
        <div className="alert alert-info">
          Signed in as {user?.role}. You can view dashboard records, but actions are disabled for your role.
        </div>
      )}

      <div className="row g-3 mb-4">
        {cards.map((card) => (
          <div className="col-md-4 col-sm-6" key={card.label}>
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body d-flex align-items-center gap-3">
                <div className="fs-1">{card.icon}</div>
                <div>
                  <div className="text-muted small">{card.label}</div>
                  <div className={`h3 fw-bold mb-0 text-${card.color}`}>{card.value}</div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="card-title">Lead Conversion Rate</h5>
          <div className="progress" style={{ height: '24px' }}>
            <div
              className="progress-bar bg-success"
              style={{ width: `${conversionRate}%` }}
            >
              {conversionRate}%
            </div>
          </div>
          <small className="text-muted mt-1 d-block">
            {stats?.convertedLeads ?? 0} out of {stats?.totalLeads ?? 0} leads converted
          </small>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <h5 className="card-title">Quick Actions</h5>
          <div className="d-flex gap-3 flex-wrap">
            {/* Changed: dashboard stats stay visible for all roles, but quick actions now follow role permissions. */}
            {canAddData ? (
              <>
                <Link to="/customers/add" className="btn btn-dark">+ Add Customer</Link>
                <Link to="/leads" className="btn btn-outline-warning">Manage Leads</Link>
                <Link to="/interactions" className="btn btn-outline-info">Log Interaction</Link>
              </>
            ) : (
              <>
                <Link to="/customers" className="btn btn-outline-dark">View Customers</Link>
                <Link to="/leads" className="btn btn-outline-warning">View Leads</Link>
                <Link to="/interactions" className="btn btn-outline-info">View Interactions</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
