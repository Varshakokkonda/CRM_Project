import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const STATUS_COLORS = {
  NEW: 'secondary',
  CONTACTED: 'warning',
  CONVERTED: 'success',
  LOST: 'danger',
};

const emptyForm = {
  leadName: '',
  source: '',
  status: 'NEW',
  assignedTo: '',
};

const Leads = () => {
  const { canAddData, canEditData, canDeleteData } = useAuth();
  const [leads, setLeads] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editLead, setEditLead] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const res = await api.get('/leads');

      // Changed: normalize the API response so the UI stays stable even with missing values in old rows.
      const normalizedLeads = Array.isArray(res.data)
        ? res.data.map((lead) => ({
            id: lead.id,
            leadName: lead.leadName || 'Untitled Lead',
            source: lead.source || 'Unknown',
            status: lead.status || 'NEW',
            assignedTo: lead.assignedTo || 'Unassigned',
          }))
        : [];

      setLeads(normalizedLeads);
      setError('');
    } catch (err) {
      setError('Failed to load leads.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editLead) {
        await api.put(`/leads/${editLead.id}`, form);
      } else {
        await api.post('/leads', form);
      }

      setError('');
      await fetchLeads();
      resetForm();
    } catch (err) {
      setError('Failed to save lead.');
    }
  };

  const handleEdit = (lead) => {
    setEditLead(lead);
    setForm({
      leadName: lead.leadName,
      source: lead.source,
      status: lead.status,
      assignedTo: lead.assignedTo === 'Unassigned' ? '' : lead.assignedTo,
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this lead?')) return;

    try {
      await api.delete(`/leads/${id}`);
      setLeads((currentLeads) => currentLeads.filter((lead) => lead.id !== id));
    } catch (err) {
      setError('Failed to delete lead.');
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditLead(null);
    setShowForm(false);
  };

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        {/* Changed: this page now matches the backend lead model instead of an older customer-based design. */}
        <h3 className="fw-bold mb-0">Leads</h3>
        <button className="btn btn-dark" onClick={() => canAddData && setShowForm(!showForm)} disabled={!canAddData}>
          {showForm ? 'Hide Form' : '+ Add Lead'}
        </button>
      </div>

      {!canAddData && (
        <div className="alert alert-info">
          Your role has view-only access for leads.
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      {showForm && canAddData && (
        <div className="card shadow-sm mb-4">
          <div className="card-header fw-semibold">
            {editLead ? 'Edit Lead' : 'New Lead'}
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-3">
                  <label className="form-label">Lead Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.leadName}
                    onChange={(e) => setForm({ ...form, leadName: e.target.value })}
                    required
                    placeholder="Website redesign"
                  />
                </div>

                <div className="col-md-3">
                  <label className="form-label">Source *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.source}
                    onChange={(e) => setForm({ ...form, source: e.target.value })}
                    required
                    placeholder="Referral"
                  />
                </div>

                <div className="col-md-3">
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    <option value="NEW">New</option>
                    <option value="CONTACTED">Contacted</option>
                    <option value="CONVERTED">Converted</option>
                    <option value="LOST">Lost</option>
                  </select>
                </div>

                <div className="col-md-3">
                  <label className="form-label">Assigned To</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.assignedTo}
                    onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
                    placeholder="Sales Team"
                  />
                </div>

                <div className="col-12 d-flex gap-2">
                  <button type="submit" className="btn btn-dark">
                    {editLead ? 'Update Lead' : 'Save Lead'}
                  </button>
                  <button type="button" className="btn btn-outline-secondary" onClick={resetForm}>
                    Cancel
                  </button>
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
                <th>#</th>
                <th>Lead Name</th>
                <th>Source</th>
                <th>Status</th>
                <th>Assigned To</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {leads.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-muted">
                    No leads yet. Add your first lead!
                  </td>
                </tr>
              ) : (
                leads.map((lead, index) => (
                  <tr key={lead.id}>
                    <td>{index + 1}</td>
                    <td className="fw-semibold">{lead.leadName}</td>
                    <td>{lead.source}</td>
                    <td>
                      <span className={`badge bg-${STATUS_COLORS[lead.status] || 'secondary'}`}>
                        {lead.status}
                      </span>
                    </td>
                    <td className="text-muted small">{lead.assignedTo}</td>
                    <td>
                      {canEditData || canDeleteData ? (
                        <>
                          {canEditData && (
                            <button
                              className="btn btn-sm btn-outline-primary me-2"
                              onClick={() => handleEdit(lead)}
                            >
                              Edit
                            </button>
                          )}
                          {canDeleteData && (
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleDelete(lead.id)}
                            >
                              Delete
                            </button>
                          )}
                        </>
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

export default Leads;
