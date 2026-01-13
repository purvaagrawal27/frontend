import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import OfficeBearersList from './pages/OfficeBearers/OfficeBearersList';
import OfficeBearerForm from './pages/OfficeBearers/OfficeBearerForm';
import OfficeBearerDetail from './pages/OfficeBearers/OfficeBearerDetail';
import CampaignsList from './pages/Campaigns/CampaignsList';
import CampaignForm from './pages/Campaigns/CampaignForm';
import CampaignDetail from './pages/Campaigns/CampaignDetail';
import ReviewsList from './pages/Reviews/ReviewsList';
import ReviewForm from './pages/Reviews/ReviewForm';
import ReviewDetail from './pages/Reviews/ReviewDetail';
import ReviewSubmissionForm from './pages/Reviews/ReviewSubmissionForm';
import MyTasks from './pages/MyTasks';
import MyReviews from './pages/MyReviews';
import Profile from './pages/Profile';
import PositionsManagement from './pages/Admin/MasterData/PositionsManagement';
import OrganizationsManagement from './pages/Admin/MasterData/OrganizationsManagement';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="App">
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            {/* Admin Only Routes */}
            <Route
              path="/office-bearers"
              element={
                <ProtectedRoute adminOnly>
                  <OfficeBearersList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/office-bearers/create"
              element={
                <ProtectedRoute adminOnly>
                  <OfficeBearerForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/office-bearers/:id"
              element={
                <ProtectedRoute>
                  <OfficeBearerDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/office-bearers/:id/edit"
              element={
                <ProtectedRoute>
                  <OfficeBearerForm />
                </ProtectedRoute>
              }
            />

            <Route
              path="/campaigns"
              element={
                <ProtectedRoute adminOnly>
                  <CampaignsList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/campaigns/create"
              element={
                <ProtectedRoute adminOnly>
                  <CampaignForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/campaigns/:id"
              element={
                <ProtectedRoute>
                  <CampaignDetail />
                </ProtectedRoute>
              }
            />

            <Route
              path="/reviews"
              element={
                <ProtectedRoute adminOnly>
                  <ReviewsList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reviews/create"
              element={
                <ProtectedRoute adminOnly>
                  <ReviewForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reviews/:id"
              element={
                <ProtectedRoute>
                  <ReviewDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reviews/submit/:instanceId"
              element={
                <ProtectedRoute>
                  <ReviewSubmissionForm />
                </ProtectedRoute>
              }
            />

            {/* Office Bearer Routes */}
            <Route
              path="/my-tasks"
              element={
                <ProtectedRoute>
                  <MyTasks />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-reviews"
              element={
                <ProtectedRoute>
                  <MyReviews />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            {/* Admin Master Data Management Routes */}
            <Route
              path="/admin/master-data/positions"
              element={
                <ProtectedRoute adminOnly>
                  <PositionsManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/master-data/organizations"
              element={
                <ProtectedRoute adminOnly>
                  <OrganizationsManagement />
                </ProtectedRoute>
              }
            />

            {/* Redirect root to dashboard */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* 404 */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>

          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
          />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

