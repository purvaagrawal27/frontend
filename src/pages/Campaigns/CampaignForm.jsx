import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import MainLayout from '../../components/Layout/MainLayout';
import api from '../../config/api';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';

const CampaignForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { register, handleSubmit, formState: { errors }, setValue } = useForm();
  const [loading, setLoading] = useState(false);
  const [officeBearers, setOfficeBearers] = useState([]);
  const [parentCampaigns, setParentCampaigns] = useState([]);
  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    fetchOfficeBearers();
    if (isAdmin()) {
      fetchParentCampaigns();
    }
    if (id) {
      fetchCampaignDetails();
    }
  }, [id]);

  const fetchOfficeBearers = async () => {
    try {
      const response = await api.get('/office-bearers');
      setOfficeBearers(response.data.filter(ob => ob.is_active));
    } catch (error) {
      console.error('Error fetching office bearers:', error);
    }
  };

  const fetchParentCampaigns = async () => {
    try {
      const response = await api.get('/campaigns');
      setParentCampaigns(response.data);
    } catch (error) {
      console.error('Error fetching campaigns:', error);
    }
  };

  const fetchCampaignDetails = async () => {
    try {
      const response = await api.get(`/campaigns/${id}`);
      const campaign = response.data;
      setValue('name', campaign.name);
      setValue('description', campaign.description);
      setValue('start_date', campaign.start_date);
      setValue('end_date', campaign.end_date);
      setValue('owner_id', campaign.owner_id);
      setValue('parent_campaign_id', campaign.parent_campaign_id);
    } catch (error) {
      toast.error('Failed to fetch campaign details');
      navigate('/campaigns');
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setDocuments(files);
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const formData = {
        ...data,
        documents: documents.map(file => ({
          file_name: file.name,
          file_path: `/uploads/${file.name}`, // In production, upload to proper storage
          file_type: file.type
        }))
      };

      if (id) {
        await api.put(`/campaigns/${id}`, formData);
        toast.success('Campaign updated successfully');
      } else {
        await api.post('/campaigns', formData);
        toast.success('Campaign created successfully');
      }
      navigate('/campaigns');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save campaign');
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto">
        <div className="card">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {id ? 'Edit Campaign' : 'Create Campaign'}
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                {id ? 'Update campaign details' : 'Create a new campaign or task'}
              </p>
            </div>
            <button
              onClick={() => navigate('/campaigns')}
              className="btn-secondary"
            >
              Back to List
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Parent Campaign (for subtasks) */}
            {isAdmin() && !id && (
              <div>
                <label className="form-label">
                  Parent Campaign (Optional - leave empty for main campaign)
                </label>
                <select {...register('parent_campaign_id')} className="form-input">
                  <option value="">None (Main Campaign)</option>
                  {parentCampaigns.map(campaign => (
                    <option key={campaign.id} value={campaign.id}>
                      {campaign.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Select a parent campaign to create this as a subtask
                </p>
              </div>
            )}

            {/* Campaign Name */}
            <div>
              <label className="form-label">Campaign/Task Name *</label>
              <input
                type="text"
                {...register('name', { required: 'Name is required' })}
                className="form-input"
                placeholder="Enter campaign name"
              />
              {errors.name && <p className="form-error">{errors.name.message}</p>}
            </div>

            {/* Description */}
            <div>
              <label className="form-label">Description *</label>
              <textarea
                {...register('description', { required: 'Description is required' })}
                className="form-input"
                rows="4"
                placeholder="Describe the campaign objectives and details"
              />
              {errors.description && <p className="form-error">{errors.description.message}</p>}
            </div>

            {/* Date Range */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Start Date *</label>
                <input
                  type="date"
                  {...register('start_date', { required: 'Start date is required' })}
                  className="form-input"
                />
                {errors.start_date && <p className="form-error">{errors.start_date.message}</p>}
              </div>

              <div>
                <label className="form-label">End Date *</label>
                <input
                  type="date"
                  {...register('end_date', { required: 'End date is required' })}
                  className="form-input"
                />
                {errors.end_date && <p className="form-error">{errors.end_date.message}</p>}
              </div>
            </div>

            {/* Owner Assignment */}
            <div>
              <label className="form-label">Assign Owner (Office Bearer) *</label>
              <select
                {...register('owner_id', { required: 'Owner is required' })}
                className="form-input"
              >
                <option value="">Select Office Bearer</option>
                {officeBearers.map(bearer => (
                  <option key={bearer.id} value={bearer.id}>
                    {bearer.full_name_english} - {bearer.email}
                  </option>
                ))}
              </select>
              {errors.owner_id && <p className="form-error">{errors.owner_id.message}</p>}
            </div>

            {/* Document Upload */}
            <div>
              <label className="form-label">Upload Documents (Optional)</label>
              <input
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                onChange={handleFileChange}
                className="form-input"
              />
              <p className="text-xs text-gray-500 mt-1">
                Upload PDFs, Documents, Excel files, or Images
              </p>
              {documents.length > 0 && (
                <div className="mt-2">
                  <p className="text-sm font-medium">Selected files:</p>
                  <ul className="list-disc list-inside text-sm text-gray-600">
                    {documents.map((file, index) => (
                      <li key={index}>{file.name}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4 pt-6 border-t">
              <button
                type="button"
                onClick={() => navigate('/campaigns')}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex items-center"
              >
                {loading ? <LoadingSpinner size="sm" /> : (id ? 'Update Campaign' : 'Create Campaign')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </MainLayout>
  );
};

export default CampaignForm;
