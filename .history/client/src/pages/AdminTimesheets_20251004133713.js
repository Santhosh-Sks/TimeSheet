import React, { useState, useEffect } from 'react';
import { adminAPI } from '../utils/api';

const AdminTimesheets = () => {
  const [allTimesheets, setAllTimesheets] = useState([]);
  const [pendingTimesheets, setPendingTimesheets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [filters, setFilters] = useState({
    employee: '',
    project: '',
    status: ''
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTimesheets();
  }, [filters]);

  const fetchTimesheets = async () => {
    try {
      setLoading(true);
      
      // Fetch all timesheets with filters
      const allResponse = await adminAPI.getAllTimesheets(filters);
      setAllTimesheets(allResponse.data);
      
      // Fetch pending timesheets
      const pendingResponse = await adminAPI.getAllTimesheets({ 
        ...filters, 
        status: 'pending' 
      });
      setPendingTimesheets(pendingResponse.data);
      
    } catch (error) {
      console.error('Error fetching timesheets:', error);
      setError('Failed to load timesheets');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const clearFilters = () => {
    setFilters({
      employee: '',
      project: '',
      status: ''
    });
  };

  const handleApprove = async (id) => {
    try {
      await adminAPI.approveTimesheet(id);
      setMessage('Timesheet approved successfully!');
      fetchTimesheets();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to approve timesheet');
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Are you sure you want to reject this timesheet entry?')) {
      return;
    }

    try {
      await adminAPI.rejectTimesheet(id);
      setMessage('Timesheet rejected successfully!');
      fetchTimesheets();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to reject timesheet');
    }
  };

  const getUniqueValues = (data, field) => {
    return [...new Set(data.map(item => item[field]).filter(Boolean))];
  };

  const employees = getUniqueValues(allTimesheets, 'user_name');
  const projects = getUniqueValues(allTimesheets, 'project');

  if (loading && allTimesheets.length === 0) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading timesheets...</p>
      </div>
    );
  }

  const TimesheetTable = ({ timesheets, showActions = true }) => (
    <table className="table">
      <thead>
        <tr>
          <th>Employee</th>
          <th>Date</th>
          <th>Project</th>
          <th>Hours</th>
          <th>Description</th>
          <th>Status</th>
          <th>Submitted</th>
          {showActions && <th>Actions</th>}
        </tr>
      </thead>
      <tbody>
        {timesheets.map((entry) => (
          <tr key={entry.id}>
            <td>{entry.user_name}</td>
            <td>{new Date(entry.date).toLocaleDateString()}</td>
            <td>{entry.project}</td>
            <td>{entry.hours}h</td>
            <td title={entry.description}>
              {entry.description.length > 40
                ? `${entry.description.substring(0, 40)}...`
                : entry.description
              }
            </td>
            <td>
              <span className={`status-badge status-${entry.status}`}>
                {entry.status}
              </span>
            </td>
            <td>{new Date(entry.created_at).toLocaleDateString()}</td>
            {showActions && (
              <td>
                {entry.status === 'pending' ? (
                  <>
                    <button
                      className="btn btn-sm btn-success"
                      onClick={() => handleApprove(entry.id)}
                      style={{ marginRight: '5px' }}
                    >
                      Approve
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleReject(entry.id)}
                    >
                      Reject
                    </button>
                  </>
                ) : (
                  <span className="text-muted">
                    {entry.status === 'approved' ? 'Approved' : 'Rejected'}
                  </span>
                )}
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <div className="dashboard">
      <div className="welcome-section">
        <h1>Timesheet Management</h1>
        <p>Review and approve employee timesheet entries</p>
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

      {/* Filters */}
      <div className="table-section">
        <h3>Filters</h3>
        <div className="table-filters">
          <input
            type="text"
            name="employee"
            placeholder="Filter by employee name"
            value={filters.employee}
            onChange={handleFilterChange}
          />
          
          <select
            name="project"
            value={filters.project}
            onChange={handleFilterChange}
          >
            <option value="">All Projects</option>
            {projects.map(project => (
              <option key={project} value={project}>
                {project}
              </option>
            ))}
          </select>

          <select
            name="status"
            value={filters.status}
            onChange={handleFilterChange}
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

          <button className="btn btn-secondary" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="table-section">
        <div className="table-header">
          <div>
            <button
              className={`btn ${activeTab === 'all' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('all')}
              style={{ marginRight: '10px' }}
            >
              All Entries ({allTimesheets.length})
            </button>
            <button
              className={`btn ${activeTab === 'pending' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('pending')}
            >
              Pending Approval ({pendingTimesheets.length})
            </button>
          </div>
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <div className="loading-spinner" style={{ margin: '0 auto' }}></div>
            <p>Loading timesheets...</p>
          </div>
        )}

        {/* All Timesheets Table */}
        {activeTab === 'all' && !loading && (
          <>
            <h3>All Timesheet Entries</h3>
            {allTimesheets.length > 0 ? (
              <TimesheetTable timesheets={allTimesheets} />
            ) : (
              <p>No timesheet entries found.</p>
            )}
          </>
        )}

        {/* Pending Timesheets Table */}
        {activeTab === 'pending' && !loading && (
          <>
            <h3>Pending Approval</h3>
            {pendingTimesheets.length > 0 ? (
              <TimesheetTable timesheets={pendingTimesheets} showActions={true} />
            ) : (
              <p>No pending timesheets found.</p>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminTimesheets;
