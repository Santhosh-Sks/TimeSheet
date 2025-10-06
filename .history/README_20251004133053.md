# Timesheet Management System

A full-stack web application for managing employee timesheets with admin approval workflow.

## Features

### Login System
- Admin and Employee login with email/password
- JWT-based authentication
- Role-based access control

### Employee Dashboard
- Welcome message with username
- Day-wise hours worked chart (line/bar)
- Project-wise hours worked chart (pie/bar)
- KPI cards for weekly and monthly hours

### Admin Dashboard
- Total hours overview for all employees
- All entries table (approved + pending)
- Pending entries table for approval
- Employee and project filters

### Timesheet Management
- Daily work logging form (Date, Project, Hours, Description)
- View all entries with status
- Edit pending entries
- Admin approval/rejection workflow

## Tech Stack

### Frontend
- React 18
- Chart.js for data visualization
- Axios for API calls
- React Router for navigation
- CSS3 for styling

### Backend
- Node.js with Express
- SQLite database
- JWT authentication
- bcryptjs for password hashing
- CORS enabled

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd timesheet-management
```

2. Install dependencies for both backend and frontend:
```bash
npm run install-all
```

3. Seed the database with sample data:
```bash
npm run seed
```

4. Start the development server:
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Default Login Credentials

### Admin Account
- Email: admin@company.com
- Password: admin123

### Employee Accounts
- Email: employee1@company.com
- Password: emp123

- Email: employee2@company.com
- Password: emp123

## API Endpoints

### Authentication
- POST /api/auth/login - User login
- GET /api/auth/me - Get current user

### Timesheets
- GET /api/timesheets - Get user timesheets
- POST /api/timesheets - Create new timesheet entry
- PUT /api/timesheets/:id - Update timesheet entry
- DELETE /api/timesheets/:id - Delete timesheet entry

### Admin
- GET /api/admin/timesheets - Get all timesheets
- PUT /api/admin/timesheets/:id/approve - Approve timesheet
- PUT /api/admin/timesheets/:id/reject - Reject timesheet
- GET /api/admin/stats - Get dashboard statistics

## Database Schema

### Users Table
- id (PRIMARY KEY)
- name (TEXT)
- email (TEXT UNIQUE)
- password (TEXT)
- role (TEXT) - 'admin' or 'employee'

### Timesheets Table
- id (PRIMARY KEY)
- user_id (FOREIGN KEY)
- date (TEXT)
- project (TEXT)
- hours (REAL)
- description (TEXT)
- status (TEXT) - 'pending', 'approved', 'rejected'
- created_at (DATETIME)
- updated_at (DATETIME)

## Project Structure

```
timesheet-management/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/         # Page components
│   │   ├── utils/         # API and utility functions
│   │   └── styles/        # CSS files
│   └── package.json
├── server/                 # Node.js backend
│   ├── models/            # Database models
│   ├── routes/            # API routes
│   ├── middleware/        # Authentication middleware
│   ├── database.js        # Database connection
│   ├── seedData.js        # Sample data seeder
│   └── server.js          # Express server
├── package.json
└── README.md
```

## Development

- Backend runs on port 5000
- Frontend runs on port 3000
- Database file: `server/timesheet.db`

## Deployment

For production deployment:

1. Build the React app:
```bash
cd client && npm run build
```

2. Serve the built files with Express
3. Set environment variables for production
4. Use a production database (PostgreSQL, MySQL, etc.)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License
