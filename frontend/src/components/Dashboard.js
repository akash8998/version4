import React, { useState, useEffect } from 'react';
import axios from 'axios';
import UserManagement from './UserManagement';
import VehicleManagement from './VehicleManagement';
import TalentManagement from './TalentManagement';
import ShopManagement from './ShopManagement';
import DiscussionForum from './DiscussionForum';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = ({ user, onLogout }) => {
  const [statistics, setStatistics] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  
  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      
      // Test basic API connectivity first
      const healthCheck = await axios.get(`${API}/health`);
      console.log('API Health:', healthCheck.data);
      
      // For now, let's just show we're connected and set dummy data
      setStatistics({
        users: { total_users: 1, active_users: 1, online_users: 1, inactive_users: 0 },
        vehicles: { total_vehicles: 0, available_vehicles: 0, total_drivers: 0, active_bookings: 0 },
        jobs: { total_candidates: 3, shortlisted_candidates: 0, active_job_posts: 0, immediate_joiners: 1 },
        shops: { total_shops: 3, active_shops: 3, total_feedback: 0, new_feedback: 0 }
      });
      
    } catch (err) {
      console.error('Error fetching statistics:', err);
      setError('Unable to connect to backend. Please check your connection.');
      
      // If unauthorized, logout
      if (err.response?.status === 401) {
        onLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    onLogout();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-red-600">{error}</div>
      </div>
    );
  }

  const StatCard = ({ title, value, subtitle, icon, color = "bg-blue-500" }) => (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="p-5">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className={`w-8 h-8 ${color} rounded-md flex items-center justify-center`}>
              <span className="text-white text-sm font-bold">{icon}</span>
            </div>
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
              <dd>
                <div className="text-lg font-medium text-gray-900">{value}</div>
                {subtitle && <div className="text-sm text-gray-500">{subtitle}</div>}
              </dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">WeFMCG Dashboard</h1>
              <p className="text-sm text-gray-600">Welcome back, {user.first_name} {user.last_name}</p>
              <p className="text-xs text-gray-500">Role: {user.role}</p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 overflow-x-auto">
            {[
              { key: 'overview', label: 'Overview' },
              { key: 'users', label: 'User Management' },
              { key: 'vehicles', label: 'Vehicle Management' },
              { key: 'talent', label: 'Talent Management' },
              { key: 'shops', label: 'Shop Management' },
              { key: 'forum', label: 'Discussion Forum' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.key
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'overview' && (
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-4">System Overview</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Total Users"
                value={statistics.users?.total_users || 0}
                subtitle={`${statistics.users?.active_users || 0} active`}
                icon="👥"
                color="bg-blue-500"
              />
              <StatCard
                title="Total Vehicles"
                value={statistics.vehicles?.total_vehicles || 0}
                subtitle={`${statistics.vehicles?.available_vehicles || 0} available`}
                icon="🚗"
                color="bg-green-500"
              />
              <StatCard
                title="Total Candidates"
                value={statistics.jobs?.total_candidates || 0}
                subtitle={`${statistics.jobs?.shortlisted_candidates || 0} shortlisted`}
                icon="💼"
                color="bg-purple-500"
              />
              <StatCard
                title="Total Shops"
                value={statistics.shops?.total_shops || 0}
                subtitle={`${statistics.shops?.total_feedback || 0} feedback`}
                icon="🏪"
                color="bg-orange-500"
              />
            </div>
            
            <div className="mt-8 bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">🚀 WeFMCG Platform Features</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">🔐 Authentication System</h4>
                  <p className="text-sm text-gray-600">JWT-based authentication with role-based access control</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">👥 User Management</h4>
                  <p className="text-sm text-gray-600">Admin, Owner, Company, Employee roles with full CRUD operations</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">🚗 Vehicle Management</h4>
                  <p className="text-sm text-gray-600">Fleet management, driver management, booking system</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">💼 Job & Talent Management</h4>
                  <p className="text-sm text-gray-600">Candidate search, job postings, talent pool management</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">🏪 Shop Management</h4>
                  <p className="text-sm text-gray-600">Shop directory, GST management, feedback system</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">📊 Analytics Dashboard</h4>
                  <p className="text-sm text-gray-600">Real-time statistics and business insights</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-4">User Management</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <StatCard title="Online Users" value={statistics.users?.online_users || 0} icon="🟢" />
              <StatCard title="Inactive Users" value={statistics.users?.inactive_users || 0} icon="🔴" />
              <StatCard title="Recent Registrations" value={statistics.users?.recent_users?.length || 0} icon="📝" />
            </div>
            <div className="mt-6 bg-white shadow rounded-lg p-6">
              <p className="text-gray-600">User management features include creating users, resetting passwords, managing roles, and monitoring user activity.</p>
            </div>
          </div>
        )}

        {activeTab === 'vehicles' && (
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-4">Vehicle Management</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <StatCard title="Available Vehicles" value={statistics.vehicles?.available_vehicles || 0} icon="✅" />
              <StatCard title="Total Drivers" value={statistics.vehicles?.total_drivers || 0} icon="👨‍💼" />
              <StatCard title="Active Bookings" value={statistics.vehicles?.active_bookings || 0} icon="📅" />
            </div>
            <div className="mt-6 bg-white shadow rounded-lg p-6">
              <p className="text-gray-600">Vehicle management includes fleet tracking, driver management, booking system, and vehicle maintenance tracking.</p>
            </div>
          </div>
        )}

        {activeTab === 'jobs' && (
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-4">Job & Talent Management</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <StatCard title="Active Job Posts" value={statistics.jobs?.active_job_posts || 0} icon="📋" />
              <StatCard title="Immediate Joiners" value={statistics.jobs?.immediate_joiners || 0} icon="⚡" />
              <StatCard title="Recent Candidates" value={statistics.jobs?.recent_candidates || 0} icon="👤" />
            </div>
            <div className="mt-6 bg-white shadow rounded-lg p-6">
              <p className="text-gray-600">Talent management features include candidate search with advanced filters, job posting management, and candidate shortlisting.</p>
            </div>
          </div>
        )}

        {activeTab === 'shops' && (
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-4">Shop Management</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <StatCard title="Active Shops" value={statistics.shops?.active_shops || 0} icon="🏪" />
              <StatCard title="New Feedback" value={statistics.shops?.new_feedback || 0} icon="📝" />
              <StatCard title="Recommended" value={statistics.shops?.recommended_shops || 0} icon="👍" />
            </div>
            <div className="mt-6 bg-white shadow rounded-lg p-6">
              <p className="text-gray-600">Shop management includes shop directory with GST details, feedback and rating system, and business relationship management.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;