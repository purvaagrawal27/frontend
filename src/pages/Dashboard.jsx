import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MainLayout from '../components/Layout/MainLayout';
import api from '../config/api';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  UserGroupIcon,
  BriefcaseIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationCircleIcon
} from '@heroicons/react/24/outline';

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalOfficeBearers: 0,
    pendingApprovals: 0,
    activeCampaigns: 0,
    completedCampaigns: 0,
    activeReviews: 0,
    myTasks: 0,
    myReviews: 0,
  });
  const [recentNotifications, setRecentNotifications] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      if (isAdmin()) {
        // Fetch admin stats
        const [officeBearers, campaigns, reviews, notifications] = await Promise.all([
          api.get('/office-bearers'),
          api.get('/campaigns'),
          api.get('/reviews'),
          api.get('/common/notifications'),
        ]);

        const pendingApprovals = officeBearers.data.filter(
          ob => ob.approval_status === 'pending'
        ).length;

        const activeCampaigns = campaigns.data.filter(
          c => c.status !== 'completed'
        ).length;

        const completedCampaigns = campaigns.data.filter(
          c => c.status === 'completed'
        ).length;

        setStats({
          totalOfficeBearers: officeBearers.data.length,
          pendingApprovals,
          activeCampaigns,
          completedCampaigns,
          activeReviews: reviews.data.length,
        });

        setRecentNotifications(notifications.data.slice(0, 5));
      } else {
        // Fetch office bearer stats
        const [campaigns, reviews, notifications] = await Promise.all([
          api.get(`/campaigns?owner_id=${user.office_bearer_id}`),
          api.get('/reviews/my-reviews'),
          api.get('/common/notifications'),
        ]);

        const myActiveTasks = campaigns.data.filter(
          c => c.status !== 'completed'
        ).length;

        setStats({
          myTasks: campaigns.data.length,
          activeTasks: myActiveTasks,
          myReviews: reviews.data.length,
        });

        setRecentNotifications(notifications.data.slice(0, 5));
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="relative rounded-xl shadow-2xl p-8 text-white overflow-hidden" style={{ background: 'linear-gradient(135deg, #031720 0%, #0a2a3a 50%, #19aaed 100%)' }}>
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary rounded-full -mr-32 -mt-32 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent rounded-full -ml-24 -mb-24 blur-2xl"></div>
            <div className="absolute top-1/2 left-1/4 w-32 h-32 bg-white rounded-full blur-xl"></div>
          </div>
          
          {/* Decorative Grid Pattern */}
          <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'linear-gradient(#19aaed 1px, transparent 1px), linear-gradient(90deg, #19aaed 1px, transparent 1px)', backgroundSize: '50px 50px' }}></div>
          
          {/* Congress Logo Watermark */}
          <div className="absolute right-8 top-1/2 transform -translate-y-1/2 opacity-15">
            <img 
              src="/congress-logo.png" 
              alt="Congress" 
              className="h-40 w-40 object-contain"
              style={{ borderRadius: '50%' }}
            />
          </div>
          
          {/* Content */}
          <div className="relative z-10">
            <h1 className="text-5xl font-bold drop-shadow-2xl">
              Welcome, {isAdmin() ? 'Admin' : user?.email}! 🎉
            </h1>
            <p className="mt-4 text-white/90 text-xl drop-shadow-lg">
              {isAdmin()
                ? 'Manage office bearers, campaigns, and reviews from your dashboard'
                : 'View your assigned tasks and reviews'}
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isAdmin() ? (
            <>
              <StatsCard
                title="Total Office Bearers"
                value={stats.totalOfficeBearers}
                icon={<UserGroupIcon className="h-8 w-8" />}
                color="bg-primary"
                link="/office-bearers"
              />
              <StatsCard
                title="Pending Approvals"
                value={stats.pendingApprovals}
                icon={<ClockIcon className="h-8 w-8" />}
                color="bg-yellow-500"
                link="/office-bearers?status=pending"
              />
              <StatsCard
                title="Active Campaigns"
                value={stats.activeCampaigns}
                icon={<BriefcaseIcon className="h-8 w-8" />}
                color="bg-green-500"
                link="/campaigns"
              />
              <StatsCard
                title="Completed Campaigns"
                value={stats.completedCampaigns}
                icon={<CheckCircleIcon className="h-8 w-8" />}
                color="bg-secondary"
                link="/campaigns?status=completed"
              />
              <StatsCard
                title="Active Reviews"
                value={stats.activeReviews}
                icon={<DocumentTextIcon className="h-8 w-8" />}
                color="bg-text-dark"
                link="/reviews"
              />
            </>
          ) : (
            <>
              <StatsCard
                title="My Tasks"
                value={stats.myTasks}
                icon={<BriefcaseIcon className="h-8 w-8" />}
                color="bg-primary"
                link="/my-tasks"
              />
              <StatsCard
                title="Active Tasks"
                value={stats.activeTasks}
                icon={<ClockIcon className="h-8 w-8" />}
                color="bg-secondary"
                link="/my-tasks?status=active"
              />
              <StatsCard
                title="My Reviews"
                value={stats.myReviews}
                icon={<DocumentTextIcon className="h-8 w-8" />}
                color="bg-text-dark"
                link="/my-reviews"
              />
            </>
          )}
        </div>

        {/* Recent Notifications */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-text-dark">Recent Notifications</h2>
            <Link to="/notifications" className="text-text-link hover:text-primary font-semibold hover:underline text-sm transition-colors">
              View All
            </Link>
          </div>

          {recentNotifications.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No notifications</p>
          ) : (
            <div className="space-y-3">
              {recentNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    !notification.is_read ? 'bg-accent/20 border-primary shadow-md' : 'bg-white border-gray-200'
                  }`}
                >
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      {notification.type === 'signup_request' ? (
                        <UserGroupIcon className="h-6 w-6 text-primary" />
                      ) : notification.type === 'task_completed' ? (
                        <CheckCircleIcon className="h-6 w-6 text-green-600" />
                      ) : (
                        <ExclamationCircleIcon className="h-6 w-6 text-yellow-600" />
                      )}
                    </div>
                    <div className="ml-3 flex-1">
                      <h4 className="text-sm font-semibold text-text-dark">{notification.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(notification.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h2 className="text-xl font-bold text-text-dark mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {isAdmin() ? (
              <>
                <Link
                  to="/office-bearers/create"
                  className="p-6 border-3 border-dashed border-gray-300 rounded-xl hover:border-primary hover:bg-accent/10 transition-all text-center transform hover:scale-105 hover:shadow-lg"
                >
                  <UserGroupIcon className="h-10 w-10 mx-auto text-primary mb-2" />
                  <span className="text-sm font-semibold text-text-dark">Create Office Bearer</span>
                </Link>
                <Link
                  to="/campaigns/create"
                  className="p-6 border-3 border-dashed border-gray-300 rounded-xl hover:border-primary hover:bg-accent/10 transition-all text-center transform hover:scale-105 hover:shadow-lg"
                >
                  <BriefcaseIcon className="h-10 w-10 mx-auto text-primary mb-2" />
                  <span className="text-sm font-semibold text-text-dark">Create Campaign</span>
                </Link>
                <Link
                  to="/reviews/create"
                  className="p-6 border-3 border-dashed border-gray-300 rounded-xl hover:border-primary hover:bg-accent/10 transition-all text-center transform hover:scale-105 hover:shadow-lg"
                >
                  <DocumentTextIcon className="h-10 w-10 mx-auto text-primary mb-2" />
                  <span className="text-sm font-semibold text-text-dark">Create Review</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/profile"
                  className="p-6 border-3 border-dashed border-gray-300 rounded-xl hover:border-primary hover:bg-accent/10 transition-all text-center transform hover:scale-105 hover:shadow-lg"
                >
                  <UserGroupIcon className="h-10 w-10 mx-auto text-primary mb-2" />
                  <span className="text-sm font-semibold text-text-dark">My Profile</span>
                </Link>
                <Link
                  to="/my-tasks"
                  className="p-6 border-3 border-dashed border-gray-300 rounded-xl hover:border-primary hover:bg-accent/10 transition-all text-center transform hover:scale-105 hover:shadow-lg"
                >
                  <BriefcaseIcon className="h-10 w-10 mx-auto text-primary mb-2" />
                  <span className="text-sm font-semibold text-text-dark">View My Tasks</span>
                </Link>
                <Link
                  to="/my-reviews"
                  className="p-6 border-3 border-dashed border-gray-300 rounded-xl hover:border-primary hover:bg-accent/10 transition-all text-center transform hover:scale-105 hover:shadow-lg"
                >
                  <DocumentTextIcon className="h-10 w-10 mx-auto text-primary mb-2" />
                  <span className="text-sm font-semibold text-text-dark">View My Reviews</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

const StatsCard = ({ title, value, icon, color, link }) => {
  return (
    <Link to={link} className="bg-white rounded-xl shadow-md p-6 hover:shadow-2xl transition-all transform hover:scale-105 border-l-4 border-primary">
      <div className="flex items-center">
        <div className={`${color} text-white p-4 rounded-xl shadow-lg`}>{icon}</div>
        <div className="ml-4">
          <p className="text-sm text-gray-600 font-medium">{title}</p>
          <p className="text-3xl font-bold text-text-dark">{value}</p>
        </div>
      </div>
    </Link>
  );
};

export default Dashboard;

