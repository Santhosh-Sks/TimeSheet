import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { timesheetAPI, adminAPI } from '../utils/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar, Pie } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (user.role === 'admin') {
          const response = await adminAPI.getAdminStats();
          setStats(response.data);
        } else {
          const response = await timesheetAPI.getStats();
          setStats(response.data);
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user.role]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (user.role === 'admin') {
    return <AdminDashboard stats={stats} user={user} />;
  } else {
    return <EmployeeDashboard stats={stats} user={user} />;
  }
};

const EmployeeDashboard = ({ stats, user }) => {
  // Prepare daily hours chart data
  const dailyChartData = {
    labels: stats?.dailyHours?.map(item => 
      new Date(item.date).toLocaleDateString()
    ).reverse() || [],
    datasets: [
      {
        label: 'Hours Worked',
        data: stats?.dailyHours?.map(item => item.hours).reverse() || [],
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.1,
      },
    ],
  };

  // Prepare project hours chart data
  const projectChartData = {
    labels: stats?.projectHours?.map(item => item.project) || [],
    datasets: [
      {
        label: 'Hours',
        data: stats?.projectHours?.map(item => item.hours) || [],
        backgroundColor: [
          'rgba(255, 99, 132, 0.5)',
          'rgba(54, 162, 235, 0.5)',
          'rgba(255, 205, 86, 0.5)',
          'rgba(75, 192, 192, 0.5)',
          'rgba(153, 102, 255, 0.5)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 205, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
    },
  };

  return (
    <div className="dashboard">
      <div className="welcome-section">
        <h1>Welcome, {user.name}!</h1>
        <p>Here's your timesheet overview</p>
      </div>

      {/* KPI Cards */}
      <div className="kpi-cards">
        <div className="kpi-card">
          <h3>This Week</h3>
          <div className="kpi-value">{stats?.weeklyHours || 0}h</div>
        </div>
        <div className="kpi-card">
          <h3>This Month</h3>
          <div className="kpi-value">{stats?.monthlyHours || 0}h</div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-section">
        <div className="chart-card">
          <h3>Daily Hours Worked (Last 30 Days)</h3>
          {stats?.dailyHours?.length > 0 ? (
            <Line data={dailyChartData} options={chartOptions} />
          ) : (
            <p>No data available</p>
          )}
        </div>

        <div className="chart-card">
          <h3>Project-wise Hours</h3>
          {stats?.projectHours?.length > 0 ? (
            <Bar data={projectChartData} options={chartOptions} />
          ) : (
            <p>No data available</p>
          )}
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = ({ stats, user }) => {
  // Prepare employee hours chart data
  const employeeChartData = {
    labels: stats?.employeeHours?.map(item => item.name) || [],
    datasets: [
      {
        label: 'Total Hours',
        data: stats?.employeeHours?.map(item => item.total_hours) || [],
        backgroundColor: 'rgba(54, 162, 235, 0.5)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1,
      },
    ],
  };

  // Prepare project hours chart data
  const projectChartData = {
    labels: stats?.projectHours?.map(item => item.project) || [],
    datasets: [
      {
        label: 'Hours',
        data: stats?.projectHours?.map(item => item.total_hours) || [],
        backgroundColor: [
          'rgba(255, 99, 132, 0.5)',
          'rgba(54, 162, 235, 0.5)',
          'rgba(255, 205, 86, 0.5)',
          'rgba(75, 192, 192, 0.5)',
          'rgba(153, 102, 255, 0.5)',
        ],
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
    },
  };

  return (
    <div className="dashboard">
      <div className="welcome-section">
        <h1>Welcome, {user.name}!</h1>
        <p>Admin Dashboard - Timesheet Overview</p>
      </div>

      {/* KPI Cards */}
      <div className="kpi-cards">
        <div className="kpi-card">
          <h3>Total Employees</h3>
          <div className="kpi-value">{stats?.totalEmployees || 0}</div>
        </div>
        <div className="kpi-card">
          <h3>Total Hours</h3>
          <div className="kpi-value">{stats?.totalHours || 0}h</div>
        </div>
        <div className="kpi-card">
          <h3>Pending Entries</h3>
          <div className="kpi-value">{stats?.pendingEntries || 0}</div>
        </div>
        <div className="kpi-card">
          <h3>Approved Entries</h3>
          <div className="kpi-value">{stats?.approvedEntries || 0}</div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-section">
        <div className="chart-card">
          <h3>Employee Hours Overview</h3>
          {stats?.employeeHours?.length > 0 ? (
            <Bar data={employeeChartData} options={chartOptions} />
          ) : (
            <p>No data available</p>
          )}
        </div>

        <div className="chart-card">
          <h3>Project Hours Distribution</h3>
          {stats?.projectHours?.length > 0 ? (
            <Pie data={projectChartData} options={chartOptions} />
          ) : (
            <p>No data available</p>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="table-section">
        <h3>Recent Activity</h3>
        {stats?.recentActivity?.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Date</th>
                <th>Project</th>
                <th>Hours</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentActivity.slice(0, 10).map((entry) => (
                <tr key={entry.id}>
                  <td>{entry.user_name}</td>
                  <td>{new Date(entry.date).toLocaleDateString()}</td>
                  <td>{entry.project}</td>
                  <td>{entry.hours}h</td>
                  <td>
                    <span className={`status-badge status-${entry.status}`}>
                      {entry.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No recent activity</p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
