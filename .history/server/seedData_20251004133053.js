const bcrypt = require('bcryptjs');
const { db } = require('./database');

const seedData = async () => {
  try {
    console.log('Starting database seeding...');

    // Clear existing data
    await new Promise((resolve, reject) => {
      db.run('DELETE FROM timesheets', (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    await new Promise((resolve, reject) => {
      db.run('DELETE FROM users', (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    // Hash passwords
    const adminPassword = await bcrypt.hash('admin123', 10);
    const empPassword = await bcrypt.hash('emp123', 10);

    // Insert users
    const users = [
      { name: 'Admin User', email: 'admin@company.com', password: adminPassword, role: 'admin' },
      { name: 'John Doe', email: 'employee1@company.com', password: empPassword, role: 'employee' },
      { name: 'Jane Smith', email: 'employee2@company.com', password: empPassword, role: 'employee' }
    ];

    const userIds = [];
    for (const user of users) {
      const userId = await new Promise((resolve, reject) => {
        db.run(
          'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
          [user.name, user.email, user.password, user.role],
          function(err) {
            if (err) reject(err);
            else resolve(this.lastID);
          }
        );
      });
      userIds.push(userId);
    }

    console.log('Users created successfully');

    // Generate timesheet entries for the last 30 days
    const projects = ['Website Redesign', 'Mobile App', 'Database Migration', 'API Development', 'Testing'];
    const descriptions = [
      'Working on frontend components',
      'Backend API development',
      'Database schema updates',
      'Bug fixes and testing',
      'Code review and documentation',
      'Meeting with stakeholders',
      'Feature implementation',
      'Performance optimization'
    ];

    const timesheets = [];
    const today = new Date();

    // Create entries for employee users only (skip admin)
    for (let userIndex = 1; userIndex < userIds.length; userIndex++) {
      const userId = userIds[userIndex];
      
      for (let day = 0; day < 30; day++) {
        const date = new Date(today);
        date.setDate(date.getDate() - day);
        const dateStr = date.toISOString().split('T')[0];

        // Skip weekends (Saturday = 6, Sunday = 0)
        if (date.getDay() === 0 || date.getDay() === 6) continue;

        // Random number of entries per day (1-3)
        const entriesPerDay = Math.floor(Math.random() * 3) + 1;

        for (let entry = 0; entry < entriesPerDay; entry++) {
          const project = projects[Math.floor(Math.random() * projects.length)];
          const description = descriptions[Math.floor(Math.random() * descriptions.length)];
          const hours = Math.round((Math.random() * 4 + 2) * 100) / 100; // 2-6 hours
          
          // 70% approved, 20% pending, 10% rejected
          let status = 'approved';
          const rand = Math.random();
          if (rand > 0.7 && rand <= 0.9) status = 'pending';
          else if (rand > 0.9) status = 'rejected';

          timesheets.push({
            user_id: userId,
            date: dateStr,
            project,
            hours,
            description,
            status
          });
        }
      }
    }

    // Insert timesheet entries
    for (const timesheet of timesheets) {
      await new Promise((resolve, reject) => {
        db.run(
          'INSERT INTO timesheets (user_id, date, project, hours, description, status) VALUES (?, ?, ?, ?, ?, ?)',
          [timesheet.user_id, timesheet.date, timesheet.project, timesheet.hours, timesheet.description, timesheet.status],
          function(err) {
            if (err) reject(err);
            else resolve(this.lastID);
          }
        );
      });
    }

    console.log(`Database seeded successfully with ${timesheets.length} timesheet entries!`);
    console.log('\nLogin Credentials:');
    console.log('Admin: admin@company.com / admin123');
    console.log('Employee 1: employee1@company.com / emp123');
    console.log('Employee 2: employee2@company.com / emp123');
    
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    // Close database connection
    db.close((err) => {
      if (err) {
        console.error('Error closing database:', err);
      } else {
        console.log('Database connection closed.');
      }
      process.exit(0);
    });
  }
};

// Initialize database first, then seed
const { initializeDatabase } = require('./database');
initializeDatabase();

// Wait a bit for database to initialize
setTimeout(seedData, 1000);
