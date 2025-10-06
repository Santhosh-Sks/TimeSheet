import axios from 'axios';

// Set base URL for API calls
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
axios.defaults.baseURL = API_BASE_URL;

// Timesheet API calls
export const timesheetAPI = {
  // Get user's timesheets
  getTimesheets: () => axios.get('/api/timesheets'),
  
  // Create new timesheet entry
  createTimesheet: (data) => axios.post('/api/timesheets', data),
  
  // Update timesheet entry
  updateTimesheet: (id, data) => axios.put(`/api/timesheets/${id}`, data),
  
  // Delete timesheet entry
  deleteTimesheet: (id) => axios.delete(`/api/timesheets/${id}`),
  
  // Get user stats for dashboard
  getStats: () => axios.get('/api/timesheets/stats')
};

// Admin API calls
export const adminAPI = {
  // Get all timesheets with filters
  getAllTimesheets: (params) => axios.get('/api/admin/timesheets', { params }),
  
  // Approve timesheet
  approveTimesheet: (id) => axios.put(`/api/admin/timesheets/${id}/approve`),
  
  // Reject timesheet
  rejectTimesheet: (id) => axios.put(`/api/admin/timesheets/${id}/reject`),
  
  // Get admin dashboard stats
  getAdminStats: () => axios.get('/api/admin/stats')
};

// Export axios for direct use if needed
export default axios;
