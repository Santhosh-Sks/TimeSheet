const express = require('express');
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get user's timesheets
router.get('/', authenticateToken, (req, res) => {
  const query = `
    SELECT t.*, u.name as user_name 
    FROM timesheets t 
    LEFT JOIN users u ON t.user_id = u.id 
    WHERE t.user_id = ? 
    ORDER BY t.date DESC
  `;

  db.all(query, [req.user.id], (err, timesheets) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }
    res.json(timesheets);
  });
});

// Create new timesheet entry
router.post('/', authenticateToken, (req, res) => {
  const { date, project, hours, description } = req.body;

  if (!date || !project || !hours || !description) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  if (hours <= 0 || hours > 24) {
    return res.status(400).json({ message: 'Hours must be between 0 and 24' });
  }

  const query = `
    INSERT INTO timesheets (user_id, date, project, hours, description, status)
    VALUES (?, ?, ?, ?, ?, 'pending')
  `;

  db.run(query, [req.user.id, date, project, hours, description], function(err) {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }

    // Get the created timesheet
    db.get('SELECT * FROM timesheets WHERE id = ?', [this.lastID], (err, timesheet) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }
      res.status(201).json(timesheet);
    });
  });
});

// Update timesheet entry (only if pending)
router.put('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { date, project, hours, description } = req.body;

  if (!date || !project || !hours || !description) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  if (hours <= 0 || hours > 24) {
    return res.status(400).json({ message: 'Hours must be between 0 and 24' });
  }

  // Check if timesheet exists and belongs to user and is pending
  db.get(
    'SELECT * FROM timesheets WHERE id = ? AND user_id = ?',
    [id, req.user.id],
    (err, timesheet) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }

      if (!timesheet) {
        return res.status(404).json({ message: 'Timesheet not found' });
      }

      if (timesheet.status !== 'pending') {
        return res.status(400).json({ message: 'Can only edit pending timesheets' });
      }

      const updateQuery = `
        UPDATE timesheets 
        SET date = ?, project = ?, hours = ?, description = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ? AND user_id = ?
      `;

      db.run(updateQuery, [date, project, hours, description, id, req.user.id], function(err) {
        if (err) {
          return res.status(500).json({ message: 'Database error' });
        }

        // Get updated timesheet
        db.get('SELECT * FROM timesheets WHERE id = ?', [id], (err, updatedTimesheet) => {
          if (err) {
            return res.status(500).json({ message: 'Database error' });
          }
          res.json(updatedTimesheet);
        });
      });
    }
  );
});

// Delete timesheet entry (only if pending)
router.delete('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;

  // Check if timesheet exists and belongs to user and is pending
  db.get(
    'SELECT * FROM timesheets WHERE id = ? AND user_id = ?',
    [id, req.user.id],
    (err, timesheet) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }

      if (!timesheet) {
        return res.status(404).json({ message: 'Timesheet not found' });
      }

      if (timesheet.status !== 'pending') {
        return res.status(400).json({ message: 'Can only delete pending timesheets' });
      }

      db.run('DELETE FROM timesheets WHERE id = ? AND user_id = ?', [id, req.user.id], function(err) {
        if (err) {
          return res.status(500).json({ message: 'Database error' });
        }
        res.json({ message: 'Timesheet deleted successfully' });
      });
    }
  );
});

// Get user stats for dashboard
router.get('/stats', authenticateToken, (req, res) => {
  const userId = req.user.id;
  
  // Get current week and month dates
  const now = new Date();
  const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  
  const weekStart = startOfWeek.toISOString().split('T')[0];
  const monthStart = startOfMonth.toISOString().split('T')[0];

  const queries = {
    weeklyHours: `
      SELECT COALESCE(SUM(hours), 0) as total 
      FROM timesheets 
      WHERE user_id = ? AND date >= ? AND status = 'approved'
    `,
    monthlyHours: `
      SELECT COALESCE(SUM(hours), 0) as total 
      FROM timesheets 
      WHERE user_id = ? AND date >= ? AND status = 'approved'
    `,
    dailyHours: `
      SELECT date, SUM(hours) as hours 
      FROM timesheets 
      WHERE user_id = ? AND status = 'approved'
      GROUP BY date 
      ORDER BY date DESC 
      LIMIT 30
    `,
    projectHours: `
      SELECT project, SUM(hours) as hours 
      FROM timesheets 
      WHERE user_id = ? AND status = 'approved'
      GROUP BY project 
      ORDER BY hours DESC
    `
  };

  let results = {};
  let completed = 0;
  const total = Object.keys(queries).length;

  Object.entries(queries).forEach(([key, query]) => {
    const params = key.includes('daily') || key.includes('project') ? [userId] : 
                   key.includes('weekly') ? [userId, weekStart] : [userId, monthStart];
    
    db.all(query, params, (err, rows) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }
      
      if (key === 'weeklyHours' || key === 'monthlyHours') {
        results[key] = rows[0]?.total || 0;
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
