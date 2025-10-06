import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await login(formData.email, formData.password);
    
    if (!result.success) {
      setError(result.message);
    }
    
    setLoading(false);
  };

  const fillCredentials = (role) => {
    if (role === 'admin') {
      setFormData({
        email: 'admin@company.com',
        password: 'admin123'
      });
    } else {
      setFormData({
        email: 'employee1@company.com',
        password: 'emp123'
      });
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>Timesheet Manager</h1>
          <p>Please login to continue</p>
        </div>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              className="form-control"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="Enter your email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              className="form-control"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Enter your password"
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="login-info">
          <h4>Demo Credentials</h4>
          <p>
            <strong>Admin:</strong> admin@company.com / admin123
            <button 
              type="button" 
              className="btn btn-sm btn-warning"
              onClick={() => fillCredentials('admin')}
              style={{ marginLeft: '10px' }}
            >
              Fill
            </button>
          </p>
          <p>
            <strong>Employee:</strong> employee1@company.com / emp123
            <button 
              type="button" 
              className="btn btn-sm btn-warning"
              onClick={() => fillCredentials('employee')}
              style={{ marginLeft: '10px' }}
            >
              Fill
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
