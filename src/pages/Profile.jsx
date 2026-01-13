import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../components/Layout/MainLayout';
import { useAuth } from '../context/AuthContext';
import api from '../config/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from 'react-toastify';

const Profile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.office_bearer_id) {
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const response = await api.get(`/office-bearers/${user.office_bearer_id}`);
      setProfile(response.data);
    } catch (error) {
      toast.error('Failed to fetch profile');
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

  if (!profile) {
    return (
      <MainLayout>
        <div className="card">
          <p className="text-center text-gray-500 py-8">Profile not available</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
            <p className="text-gray-600 mt-1">View and manage your profile information</p>
          </div>
          <button
            onClick={() => navigate(`/office-bearers/${user.office_bearer_id}/edit`)}
            className="btn-primary"
          >
            Edit Profile
          </button>
        </div>

        {/* Personal Details */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4 border-b pb-2">Personal Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <dt className="text-sm font-medium text-gray-500">Full Name (English)</dt>
              <dd className="mt-1 text-sm text-gray-900">{profile.full_name_english}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Full Name (Marathi)</dt>
              <dd className="mt-1 text-sm text-gray-900">{profile.full_name_marathi}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Gender</dt>
              <dd className="mt-1 text-sm text-gray-900">{profile.gender}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Mobile Number</dt>
              <dd className="mt-1 text-sm text-gray-900">{profile.mobile_number}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Email</dt>
              <dd className="mt-1 text-sm text-gray-900">{profile.email}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Birth Date</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {new Date(profile.birth_date).toLocaleDateString()}
              </dd>
            </div>
            <div className="md:col-span-2">
              <dt className="text-sm font-medium text-gray-500">Address</dt>
              <dd className="mt-1 text-sm text-gray-900">{profile.address}</dd>
            </div>
          </div>
        </div>

        {/* Experience Details */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4 border-b pb-2">Experience Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <dt className="text-sm font-medium text-gray-500">Division</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {profile.division_name} / {profile.division_name_marathi}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">District</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {profile.district_name} / {profile.district_name_marathi}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Organizational District</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {profile.org_district_name} / {profile.org_district_name_marathi}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Block</dt>
              <dd className="mt-1 text-sm text-gray-900">{profile.block || 'N/A'}</dd>
            </div>
          </div>
        </div>

        {/* Positions */}
        {profile.positions && profile.positions.length > 0 && (
          <div className="card">
            <h2 className="text-xl font-semibold mb-4 border-b pb-2">Positions</h2>
            <div className="space-y-4">
              {profile.positions.map((position, index) => (
                <div key={index} className="border rounded-lg p-4 bg-gray-50">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-medium text-lg">{position.position_name}</h3>
                    {position.is_current && (
                      <span className="badge badge-success">Current</span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                    <div>Type: {position.position_type}</div>
                    <div>Level: {position.level}</div>
                    <div>Year From: {position.year_from}</div>
                    {position.year_to && <div>Year To: {position.year_to}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Profile;

