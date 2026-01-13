import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import MainLayout from '../../components/Layout/MainLayout';
import api from '../../config/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';
import { PlusIcon } from '@heroicons/react/24/outline';

const CampaignsList = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const response = await api.get('/campaigns');
      setCampaigns(response.data);
    } catch (error) {
      toast.error('Failed to fetch campaigns');
    } finally {
      setLoading(false);
    }
  };

  const renderCampaignTree = (campaign, level = 0) => {
    return (
      <div key={campaign.id} style={{ marginLeft: `${level * 20}px` }}>
        <div className="border rounded-lg p-4 mb-3 bg-white hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <Link to={`/campaigns/${campaign.id}`} className="text-lg font-semibold text-primary hover:underline">
                {campaign.name}
              </Link>
              <p className="text-sm text-gray-600 mt-1">{campaign.description}</p>
              <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                <span>Owner: {campaign.owner_name || 'Unassigned'}</span>
                <span>•</span>
                <span>{new Date(campaign.start_date).toLocaleDateString()} - {new Date(campaign.end_date).toLocaleDateString()}</span>
                <span>•</span>
                <span className={`badge ${
                  campaign.status === 'completed' ? 'badge-success' :
                  campaign.status === 'in_progress' ? 'badge-warning' :
                  'badge-info'
                }`}>
                  {campaign.status.replace('_', ' ')}
                </span>
              </div>
            </div>
          </div>
        </div>
        {campaign.subtasks && campaign.subtasks.map(subtask => renderCampaignTree(subtask, level + 1))}
      </div>
    );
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
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Campaigns & Tasks</h1>
            <p className="text-gray-600 mt-1">Manage campaigns and their subtasks</p>
          </div>
          <Link to="/campaigns/create" className="btn-primary flex items-center">
            <PlusIcon className="h-5 w-5 mr-2" />
            Create Campaign
          </Link>
        </div>

        <div className="card">
          {campaigns.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No campaigns found</p>
          ) : (
            <div className="space-y-2">
              {campaigns.map(campaign => renderCampaignTree(campaign))}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default CampaignsList;

