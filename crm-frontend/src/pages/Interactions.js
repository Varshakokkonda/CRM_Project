import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const TYPE_LABELS = { CALL: 'Call', EMAIL: 'Email', MEETING: 'Meeting' };

const Interactions = () => {
  const { canAddData, canDeleteData } = useAuth();
  const [interactions, setInteractions] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ customerId: '', type: 'CALL', notes: '' });

  useEffect(() => {
    fetchInteractions();
    api.get('/customers')
      .then((res) => setCustomers(res.data))
      .catch(() => {
        // Changed: avoid an unhandled promise rejection when customer loading fails.
        setError('Failed to load customers for interactions.');
      });
  }, []);

  const fetchInteractions = async () => {
    try {
      const res = await api.get('/interactions');
      setInteractions(res.data);
    } catch (err) {
      // Changed: show a recoverable error instead of letting the page fail silently.
      setError('Failed to load interactions.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/interactions', form);
      setError('');
      fetchInteractions();
      setForm({ customerId: '', type: 'CALL', notes: '' });
      setShowForm(false);
    } catch (err) {
      alert('Failed to log interaction');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this interaction?')) return;

    try {
      await api.delete(`/interactions/${id}`);
      setInteractions((currentInteractions) =>
        currentInteractions.filter((interaction) => interaction.id !== id)
      );
    } catch (err) {
      alert('Failed to delete interaction');
    }
  };

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        {/* Changed: use plain text heading to avoid mojibake in the UI. */}
        <h3 className="fw-bold mb-0">Interactions</h3>
        <button className="btn btn-dark" onClick={() => canAddData && setShowForm(!showForm)} disabled={!canAddData}>
          {showForm ? 'Hide Form' : '+ Log Interaction'}
        </button>
      </div>

      {!canAddData && (
        <div className="alert alert-info">
          Your role has view-only access for interactions.
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      {showForm && canAddData && (
        <div className="card shadow-sm mb-4">
          <div className="card-header fw-semibold">Log New Interaction</div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Customer *</label>
                  <select
                    className="form-select"
                    value={form.customerId}
                    onChange={(e) => setForm({ ...form, customerId: e.target.value })}
                    required
                  >
                    <option value="">Select Customer</option>
                    {customers.map((customer) => (
                      <option key={customer.id} value={customer.id}>{customer.name}</option>
                    ))}
                  </select>
                </div>

                <div className="col-md-4">
                  <label className="form-label">Type *</label>
                  <select
                    className="form-select"
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  >
                    {/* Changed: replaced corrupted option labels with plain ASCII text. */}
                    <option value="CALL">Call</option>
                    <option value="EMAIL">Email</option>
                    <option value="MEETING">Meeting</option>
                  </select>
                </div>

                <div className="col-md-4 d-flex align-items-end">
                  <button type="submit" className="btn btn-dark w-100">
                    Save Interaction
                  </button>
                </div>

                <div className="col-12">
                  <label className="form-label">Notes</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="What was discussed?"
                  />
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-dark">
              <tr>
                <th>Type</th>
                <th>Customer</th>
                <th>Notes</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {interactions.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-4 text-muted">
                    No interactions logged yet.
                  </td>
                </tr>
              ) : (
                interactions.map((interaction) => (
                  <tr key={interaction.id}>
                    <td>
                      <span className="fw-semibold">
                        {/* Changed: render a readable label even if the backend sends an unknown type. */}
                        {TYPE_LABELS[interaction.type] || interaction.type}
                      </span>
                    </td>
                    <td>{interaction.customerName}</td>
                    <td className="text-muted small">{interaction.notes || 'N/A'}</td>
                    <td className="small text-muted">
                      {new Date(interaction.interactionDate).toLocaleString()}
                    </td>
                    <td>
                      {canDeleteData ? (
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(interaction.id)}
                        >
                          Delete
                        </button>
                      ) : (
                        <span className="text-muted small">{canAddData ? 'Add only' : 'View only'}</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Interactions;
