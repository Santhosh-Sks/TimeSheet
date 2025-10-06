import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        Timesheet Manager
      </div>
      
      <ul className="navbar-nav">
        <li>
          <Link 
            to="/dashboard" 
            className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
          >
            Dashboard
          </Link>
        </li>
        
        {user.role === 'employee' && (
          <li>
            <Link 
              to="/timesheets" 
              className={`nav-link ${isActive('/timesheets') ? 'active' : ''}`}
            >
              My Timesheets
            </Link>
          </li>
        )}
        
        {user.role === 'admin' && (
          <li>
            <Link 
              to="/admin/timesheets" 
              className={`nav-link ${isActive('/admin/timesheets') ? 'active' : ''}`}
            >
              Manage Timesheets
            </Link>
          </li>
        )}
      </ul>
      
      <div className="navbar-user">
        <span>Welcome, {user.name}</span>
        <button className="btn-logout" onClick={logout}>
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
