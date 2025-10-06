const express = require('express');
const { db } = require('../database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Get all timesheets (Admin only)
router.get('/timesheets', authenticateToken, requireAdmin, (req, res) => {
  const { employee, project, status } = req.query;
  
  let query = `
    SELECT t.*, u.name as user_name, u.email as user_email
    FROM timesheets t 
    LEFT JOIN users u ON t.user_id = u.id 
    WHERE 1=1
  `;
  let params = [];

  if (employee) {
    query += ' AND u.name LIKE ?';
    params.push(`%${employee}%`);
  }

  if (project) {
    query += ' AND t.project LIKE ?';
    params.push(`%${project}%`);
  }

  if (status) {
    query += ' AND t.status = ?';
    params.push(status);
  }

  query += ' ORDER BY t.created_at DESC';

  db.all(query, params, (err, timesheets) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }
    res.json(timesheets);
  });
});

// Approve timesheet
router.put('/timesheets/:id/approve', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;

  db.run(
    'UPDATE timesheets SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    ['approved', id],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ message: 'Timesheet not found' });
      }

      // Get updated timesheet with user info
      db.get(
        'SELECT t.*, u.name as user_name FROM timesheets t LEFT JOIN users u ON t.user_id = u.id WHERE t.id = ?',
        [id],
        (err, timesheet) => {
          if (err) {
            return res.status(500).json({ message: 'Database error' });
          }
          res.json(timesheet);
        }
      );
    }
  );
});

// Reject timesheet
router.put('/timesheets/:id/reject', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;

  db.run(
    'UPDATE timesheets SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    ['rejected', id],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ message: 'Timesheet not found' });
      }

      // Get updated timesheet with user info
      db.get(
        'SELECT t.*, u.name as user_name FROM timesheets t LEFT JOIN users u ON t.user_id = u.id WHERE t.id = ?',
        [id],
        (err, timesheet) => {
          if (err) {
            return res.status(500).json({ message: 'Database error' });
          }
          res.json(timesheet);
        }
      );
    }
  );
});

// Get admin dashboard stats
router.get('/stats', authenticateToken, requireAdmin, (req, res) => {
  const queries = {
    totalEmployees: 'SELECT COUNT(*) as count FROM users WHERE role = "employee"',
    totalHours: 'SELECT COALESCE(SUM(hours), 0) as total FROM timesheets WHERE status = "approved"',
    pendingEntries: 'SELECT COUNT(*) as count FROM timesheets WHERE status = "pending"',
    approvedEntries: 'SELECT COUNT(*) as count FROM timesheets WHERE status = "approved"',
    rejectedEntries: 'SELECT COUNT(*) as count FROM timesheets WHERE status = "rejected"',
    employeeHours: `
      SELECT u.name, COALESCE(SUM(t.hours), 0) as total_hours 
      FROM users u 
      LEFT JOIN timesheets t ON u.id = t.user_id AND t.status = 'approved'
      WHERE u.role = 'employee'
      GROUP BY u.id, u.name
      ORDER BY total_hours DESC
    `,
    projectHours: `
      SELECT project, SUM(hours) as total_hours 
      FROM timesheets 
      WHERE status = 'approved'
      GROUP BY project 
      ORDER BY total_hours DESC
    `,
    recentActivity: `
      SELECT t.*, u.name as user_name 
      FROM timesheets t 
      LEFT JOIN users u ON t.user_id = u.id 
      ORDER BY t.updated_at DESC 
      LIMIT 10
    `
  };

  let results = {};
  let completed = 0;
  const total = Object.keys(queries).length;

  Object.entries(queries).forEach(([key, query]) => {
    db.all(query, [], (err, rows) => {
      if (err) {
        console.error(`Error in ${key}:`, err);
        return res.status(500).json({ message: 'Database error' });
      }
      
      if (key.includes('total') || key.includes('Entries') || key === 'totalEmployees') {
        results[key] = rows[0]?.total || rows[0]?.count || 0;
      } else {
        results[key] = rows || [];
      }
      
      completed++;
      if (completed === total) {
        res.json(results);
      }
    });
  });
});

module.exports = router;
