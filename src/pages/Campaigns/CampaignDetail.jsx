import React from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../../components/Layout/MainLayout';

const CampaignDetail = () => {
  const navigate = useNavigate();

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto">
        <div className="card">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Campaign Details</h1>
          <p className="text-gray-600 mb-4">
            Campaign details with subtasks, documents, and completion status would be displayed here.
          </p>
          <button
            onClick={() => navigate('/campaigns')}
            className="btn-secondary"
          >
            Back to List
          </button>
        </div>
      </div>
    </MainLayout>
  );
};

export default CampaignDetail;

