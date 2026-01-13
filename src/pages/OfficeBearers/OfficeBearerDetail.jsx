import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '../../components/Layout/MainLayout';
import api from '../../config/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';

const OfficeBearerDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [officeBearer, setOfficeBearer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOfficeBearerDetails();
  }, [id]);

  const fetchOfficeBearerDetails = async () => {
    try {
      const response = await api.get(`/office-bearers/${id}`);
      setOfficeBearer(response.data);
    } catch (error) {
      toast.error('Failed to fetch office bearer details');
      navigate('/office-bearers');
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

  if (!officeBearer) return null;

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {officeBearer.full_name_english}
            </h1>
            <p className="text-xl text-gray-600 mt-1">
              {officeBearer.full_name_marathi}
            </p>
          </div>
          <button
            onClick={() => navigate('/office-bearers')}
            className="btn-secondary"
          >
            Back to List
          </button>
        </div>

        {/* Personal Details */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4 border-b pb-2">Personal Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <DetailItem label="Gender" value={officeBearer.gender} />
            <DetailItem label="Mobile Number" value={officeBearer.mobile_number} />
            <DetailItem label="WhatsApp Number" value={officeBearer.whatsapp_number} />
            <DetailItem label="Email" value={officeBearer.email} />
            <DetailItem label="Birth Date" value={new Date(officeBearer.birth_date).toLocaleDateString()} />
            <DetailItem label="Religion" value={officeBearer.religion} />
            <DetailItem label="Category" value={officeBearer.category} />
            <DetailItem label="Voter ID" value={officeBearer.voter_id} />
            <DetailItem
              label="Address"
              value={officeBearer.address}
              className="md:col-span-2"
            />
          </div>
        </div>

        {/* Experience Details */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4 border-b pb-2">Experience Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <DetailItem label="Division" value={officeBearer.division_name} />
            <DetailItem label="District" value={officeBearer.district_name} />
            <DetailItem label="Organizational District" value={officeBearer.org_district_name} />
            <DetailItem label="Block" value={officeBearer.block} />
          </div>
        </div>

        {/* Current Positions */}
        {officeBearer.positions && officeBearer.positions.length > 0 && (
          <div className="card">
            <h2 className="text-xl font-semibold mb-4 border-b pb-2">Positions</h2>
            <div className="space-y-4">
              {officeBearer.positions.map((position, index) => (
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

        {/* Social Media */}
        {(officeBearer.facebook_url || officeBearer.twitter_url || officeBearer.instagram_url || officeBearer.youtube_url) && (
          <div className="card">
            <h2 className="text-xl font-semibold mb-4 border-b pb-2">Social Media</h2>
            <div className="space-y-2">
              {officeBearer.facebook_url && (
                <a href={officeBearer.facebook_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline block">
                  Facebook
                </a>
              )}
              {officeBearer.twitter_url && (
                <a href={officeBearer.twitter_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline block">
                  Twitter/X
                </a>
              )}
              {officeBearer.instagram_url && (
                <a href={officeBearer.instagram_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline block">
                  Instagram
                </a>
              )}
              {officeBearer.youtube_url && (
                <a href={officeBearer.youtube_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline block">
                  YouTube
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

const DetailItem = ({ label, value, className = '' }) => (
  <div className={className}>
    <dt className="text-sm font-medium text-gray-500">{label}</dt>
    <dd className="mt-1 text-sm text-gray-900">{value || 'N/A'}</dd>
  </div>
);

export default OfficeBearerDetail;

