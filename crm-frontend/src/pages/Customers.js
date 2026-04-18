import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Customers = () => {
  const { canAddData, canEditData, canDeleteData } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const res = await api.get('/customers');
      setCustomers(res.data);
    } catch (err) {
      console.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this customer?')) return;
    try {
      await api.delete(`/customers/${id}`);
      setCustomers((currentCustomers) => currentCustomers.filter((customer) => customer.id !== id));
    } catch (err) {
      alert('Failed to delete customer');
    }
  };

  const handleSearch = async () => {
    if (!search.trim()) {
      fetchCustomers();
      return;
    }
    try {
      const res = await api.get(`/customers/search?name=${encodeURIComponent(search.trim())}`);
      setCustomers(res.data);
    } catch (err) {
      console.error('Search failed');
    }
  };

  if (loading) return <div className="text-center mt-5">Loading customers...</div>;

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        {/* Changed: use plain text heading to avoid mojibake in the UI. */}
        <h3 className="fw-bold mb-0">Customers</h3>
        {canAddData && <Link to="/customers/add" className="btn btn-dark">+ Add Customer</Link>}
      </div>

      <div className="input-group mb-4" style={{ maxWidth: '400px' }}>
        <input
          type="text"
          className="form-control"
          placeholder="Search by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
        <button className="btn btn-outline-secondary" onClick={handleSearch}>
          Search
        </button>
        {search && (
          <button className="btn btn-outline-secondary" onClick={() => { setSearch(''); fetchCustomers(); }}>
            Clear
          </button>
        )}
      </div>

      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-dark">
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Company</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-muted">
                    No customers found. Add your first customer!
                  </td>
                </tr>
              ) : (
                customers.map((customer, index) => (
                  <tr key={customer.id}>
                    <td>{index + 1}</td>
                    <td className="fw-semibold">{customer.name}</td>
                    <td>{customer.email}</td>
                    <td>{customer.phone}</td>
                    {/* Changed: show a clear fallback for older customer rows that do not have a company yet. */}
                    <td>{customer.company || 'N/A'}</td>
                    <td>
                      {canEditData || canDeleteData ? (
                        <>
                          {canEditData && (
                            <Link
                              to={`/customers/edit/${customer.id}`}
                              className="btn btn-sm btn-outline-primary me-2"
                            >
                              Edit
                            </Link>
                          )}
                          {canDeleteData && (
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleDelete(customer.id)}
                            >
                              Delete
                            </button>
                          )}
                        </>
                      ) : (
                        <span className="text-muted small">View only</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-2 text-muted small">
        Total: {customers.length} customer(s)
      </div>
    </div>
  );
};

export default Customers;
