import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../config/api';
import { BellIcon, UserCircleIcon } from '@heroicons/react/24/outline';

const Header = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMasterDataMenu, setShowMasterDataMenu] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchNotifications();
    fetchUnreadCount();
    
    // Poll for new notifications every 30 seconds
    const interval = setInterval(() => {
      fetchUnreadCount();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/common/notifications');
      setNotifications(response.data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await api.get('/common/notifications/unread-count');
      setUnreadCount(response.data.count);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const markAsRead = async (notificationId) => {
    try {
      await api.put(`/common/notifications/${notificationId}/read`);
      fetchNotifications();
      fetchUnreadCount();
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  return (
    <header className="bg-primary shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Logo and Title */}
          <div className="flex items-center">
            <Link to="/dashboard" className="flex items-center space-x-3">
              <img 
                src="/congress-logo.png" 
                alt="Congress Logo" 
                className="h-10 w-10 object-contain"
                style={{ borderRadius: '50%' }}
              />
              <div className="flex flex-col">
                <div className="text-2xl font-bold text-white leading-tight">
                  MPCC Connect
                </div>
                <div className="text-xs text-white/90 hidden lg:block">
                  महाराष्ट्र प्रदेश कॉंग्रेस कमिटी
                </div>
              </div>
            </Link>
          </div>

          {/* Navigation and Actions */}
          <div className="flex items-center space-x-4">
            {/* Navigation Links */}
            <nav className="hidden md:flex space-x-6 mr-4">
              <Link
                to="/dashboard"
                className="text-white/90 hover:text-white font-medium transition-colors hover:scale-105 transform"
              >
                Dashboard
              </Link>
              {isAdmin() && (
                <>
                  <Link
                    to="/office-bearers"
                    className="text-white/90 hover:text-white font-medium transition-colors hover:scale-105 transform"
                  >
                    Office Bearers
                  </Link>
                  <Link
                    to="/campaigns"
                    className="text-white/90 hover:text-white font-medium transition-colors hover:scale-105 transform"
                  >
                    Campaigns
                  </Link>
                  <Link
                    to="/reviews"
                    className="text-white/90 hover:text-white font-medium transition-colors hover:scale-105 transform"
                  >
                    Reviews
                  </Link>
                  
                  {/* Master Data Dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setShowMasterDataMenu(!showMasterDataMenu)}
                      onBlur={() => setTimeout(() => setShowMasterDataMenu(false), 200)}
                      className="text-white/90 hover:text-white font-medium transition-colors hover:scale-105 transform flex items-center"
                    >
                      Master Data
                      <svg className="ml-1 h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                    
                    {showMasterDataMenu && (
                      <div className="absolute left-0 mt-2 w-56 bg-white rounded-lg shadow-2xl z-50 border-2 border-primary/20">
                        <div className="py-2">
                          <Link
                            to="/admin/master-data/organizations"
                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-accent/20 hover:text-text-link font-medium transition-colors"
                            onClick={() => setShowMasterDataMenu(false)}
                          >
                            Organizations
                          </Link>
                          <Link
                            to="/admin/master-data/positions"
                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-accent/20 hover:text-text-link font-medium transition-colors"
                            onClick={() => setShowMasterDataMenu(false)}
                          >
                            Positions
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
              {!isAdmin() && (
                <>
                  <Link
                    to="/my-tasks"
                    className="text-white/90 hover:text-white font-medium transition-colors hover:scale-105 transform"
                  >
                    My Tasks
                  </Link>
                  <Link
                    to="/my-reviews"
                    className="text-white/90 hover:text-white font-medium transition-colors hover:scale-105 transform"
                  >
                    My Reviews
                  </Link>
                </>
              )}
            </nav>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-white/90 hover:text-white hover:bg-white/10 rounded-lg transition-all"
              >
                <BellIcon className="h-6 w-6" />
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-2xl z-50 max-h-96 overflow-y-auto border-2 border-primary/20">
                  <div className="p-4 border-b bg-primary/5">
                    <h3 className="text-lg font-semibold text-text-dark">Notifications</h3>
                  </div>
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-gray-500">
                      No notifications
                    </div>
                  ) : (
                    <div className="divide-y">
                      {notifications.slice(0, 10).map((notification) => (
                        <div
                          key={notification.id}
                          className={`p-4 hover:bg-accent/10 cursor-pointer transition-colors ${
                            !notification.is_read ? 'bg-accent/20 border-l-4 border-primary' : ''
                          }`}
                          onClick={() => markAsRead(notification.id)}
                        >
                          <h4 className="font-medium text-sm text-text-dark">{notification.title}</h4>
                          <p className="text-xs text-gray-600 mt-1">{notification.message}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(notification.created_at).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center space-x-2 text-white/90 hover:text-white hover:bg-white/10 px-3 py-2 rounded-lg transition-all max-w-xs"
              >
                <UserCircleIcon className="h-8 w-8 flex-shrink-0" />
                <span className="hidden md:block font-medium truncate max-w-[150px]">{user?.email}</span>
              </button>

              {/* User Dropdown */}
              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-2xl z-50 border-2 border-primary/20">
                  <div className="p-4 border-b bg-primary/5">
                    <p className="font-medium text-text-dark break-words">{user?.email}</p>
                    <p className="text-sm text-gray-500 capitalize">{user?.role}</p>
                  </div>
                  <div className="py-2">
                    <Link
                      to="/profile"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-accent/20 hover:text-text-link font-medium transition-colors"
                      onClick={() => setShowUserMenu(false)}
                    >
                      My Profile
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-medium transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

