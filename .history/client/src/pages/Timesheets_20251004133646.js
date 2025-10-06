import React, { useState, useEffect } from 'react';
import { timesheetAPI } from '../utils/api';

const Timesheets = () => {
  const [timesheets, setTimesheets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [formData, setFormData] = useState({
    date: '',
    project: '',
    hours: '',
    description: ''
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTimesheets();
  }, []);

  const fetchTimesheets = async () => {
    try {
      const response = await timesheetAPI.getTimesheets();
      setTimesheets(response.data);
    } catch (error) {
      console.error('Error fetching timesheets:', error);
      setError('Failed to load timesheets');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      if (editingEntry) {
        await timesheetAPI.updateTimesheet(editingEntry.id, formData);
        setMessage('Timesheet updated successfully!');
      } else {
        await timesheetAPI.createTimesheet(formData);
        setMessage('Timesheet created successfully!');
      }
      
      resetForm();
      fetchTimesheets();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to save timesheet');
    }
  };

  const handleEdit = (entry) => {
    if (entry.status !== 'pending') {
      setError('Can only edit pending entries');
      return;
    }

    setEditingEntry(entry);
    setFormData({
      date: entry.date,
      project: entry.project,
      hours: entry.hours.toString(),
      description: entry.description
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this entry?')) {
      return;
    }

    try {
      await timesheetAPI.deleteTimesheet(id);
      setMessage('Timesheet deleted successfully!');
      fetchTimesheets();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to delete timesheet');
    }
  };

  const resetForm = () => {
    setFormData({
      date: '',
      project: '',
      hours: '',
      description: ''
    });
    setEditingEntry(null);
    setShowForm(false);
  };

  const projects = [
    'Website Redesign',
    'Mobile App',
    'Database Migration',
    'API Development',
    'Testing',
    'Documentation',
    'Maintenance',
    'Other'
  ];

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading timesheets...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="welcome-section">
        <h1>My Timesheets</h1>
        <p>Manage your daily work entries</p>
      </div>

      {message && (
        <div className="alert alert-success">
          {message}
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {/* Add/Edit Form */}
      <div className="form-section">
        <div className="table-header">
          <h3>{editingEntry ? 'Edit Timesheet Entry' : 'Add New Entry'}</h3>
          <button
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? 'Cancel' : 'Add Entry'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="date">Date</label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  className="form-control"
                  value={formData.date}
                  onChange={handleInputChange}
                  max={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="project">Project</label>
                <select
                  id="project"
                  name="project"
                  className="form-control"
                  value={formData.project}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select a project</option>
                  {projects.map(project => (
                    <option key={project} value={project}>
                      {project}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="hours">Hours</label>
                <input
                  type="number"
                  id="hours"
                  name="hours"
                  className="form-control"
                  value={formData.hours}
                  onChange={handleInputChange}
                  min="0.5"
                  max="24"
                  step="0.5"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description">Task Description</label>
              <textarea
                id="description"
                name="description"
                className="form-control"
                value={formData.description}
                onChange={handleInputChange}
                rows="3"
                required
                placeholder="Describe what you worked on..."
              />
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingEntry ? 'Update Entry' : 'Add Entry'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Timesheets Table */}
      <div className="table-section">
        <h3>Your Timesheet Entries</h3>
        
        {timesheets.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Project</th>
                <th>Hours</th>
                <th>Description</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {timesheets.map((entry) => (
                <tr key={entry.id}>
                  <td>{new Date(entry.date).toLocaleDateString()}</td>
                  <td>{entry.project}</td>
                  <td>{entry.hours}h</td>
                  <td title={entry.description}>
                    {entry.description.length > 50
                      ? `${entry.description.substring(0, 50)}...`
                      : entry.description
                    }
                  </td>
                  <td>
                    <span className={`status-badge status-${entry.status}`}>
                      {entry.status}
                    </span>
                  </td>
                  <td>
                    {entry.status === 'pending' && (
                      <>
                        <button
                          className="btn btn-sm btn-warning"
                          onClick={() => handleEdit(entry)}
                          style={{ marginRight: '5px' }}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(entry.id)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                    {entry.status !== 'pending' && (
                      <span className="text-muted">No actions available</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No timesheet entries found. Click "Add Entry" to create your first entry.</p>
        )}
      </div>
    </div>
  );
};

export default Timesheets;
