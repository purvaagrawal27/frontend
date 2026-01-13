import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import MainLayout from '../../components/Layout/MainLayout';
import api from '../../config/api';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/LoadingSpinner';

const ReviewForm = () => {
  const navigate = useNavigate();
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [divisions, setDivisions] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [orgDistricts, setOrgDistricts] = useState([]);
  const [officeBearers, setOfficeBearers] = useState([]);
  const [documents, setDocuments] = useState([]);

  const filterType = watch('filter_type', 'all');

  useEffect(() => {
    fetchDivisions();
    fetchOfficeBearers();
  }, []);

  const fetchDivisions = async () => {
    try {
      const response = await api.get('/common/divisions');
      setDivisions(response.data);
    } catch (error) {
      console.error('Error fetching divisions:', error);
    }
  };

  const fetchOfficeBearers = async () => {
    try {
      const response = await api.get('/office-bearers');
      setOfficeBearers(response.data.filter(ob => ob.is_active));
    } catch (error) {
      console.error('Error fetching office bearers:', error);
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setDocuments(files);
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      // Prepare filter data based on selection
      const reviewData = {
        name: data.name,
        description: data.description,
        start_date: data.start_date,
        end_date: data.end_date,
        frequency: data.frequency,
        repeat_interval: parseInt(data.repeat_interval),
        length: parseInt(data.length),
        reminder_days: parseInt(data.reminder_days),
        documents: documents.map(file => ({
          file_name: file.name,
          file_path: `/uploads/${file.name}`,
          file_type: file.type
        }))
      };

      // Add filters based on filter type
      if (filterType === 'email') {
        reviewData.filter_emails = data.filter_emails ? data.filter_emails.split(',').map(e => e.trim()) : [];
      } else if (filterType === 'location') {
        reviewData.filter_divisions = data.filter_divisions ? [parseInt(data.filter_divisions)] : [];
        reviewData.filter_districts = data.filter_districts ? [parseInt(data.filter_districts)] : [];
        reviewData.filter_org_districts = data.filter_org_districts ? [parseInt(data.filter_org_districts)] : [];
      } else if (filterType === 'position') {
        reviewData.filter_positions = data.filter_positions ? data.filter_positions.split(',').map(p => p.trim()) : [];
      } else if (filterType === 'block') {
        reviewData.filter_blocks = data.filter_blocks ? data.filter_blocks.split(',').map(b => b.trim()) : [];
      }

      await api.post('/reviews', reviewData);
      toast.success('Review created successfully');
      navigate('/reviews');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create review');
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
              <h1 className="text-2xl font-bold text-gray-900">Create Review</h1>
              <p className="text-sm text-gray-600 mt-1">
                Create a recurring review assignment for office bearers
              </p>
            </div>
            <button
              onClick={() => navigate('/reviews')}
              className="btn-secondary"
            >
              Back to List
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Basic Information */}
            <div className="border-b pb-4">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Basic Information</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="form-label">Review Name *</label>
                  <input
                    type="text"
                    {...register('name', { required: 'Name is required' })}
                    className="form-input"
                    placeholder="E.g., Monthly District Progress Review"
                  />
                  {errors.name && <p className="form-error">{errors.name.message}</p>}
                </div>

                <div>
                  <label className="form-label">Description</label>
                  <textarea
                    {...register('description')}
                    className="form-input"
                    rows="3"
                    placeholder="Describe the purpose and requirements of this review"
                  />
                </div>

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
                    <label className="form-label">End Date (Optional)</label>
                    <input
                      type="date"
                      {...register('end_date')}
                      className="form-input"
                    />
                    <p className="text-xs text-gray-500 mt-1">Leave empty for ongoing reviews</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recurrence Settings */}
            <div className="border-b pb-4">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Recurrence Settings</h2>
              
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Frequency *</label>
                    <select
                      {...register('frequency', { required: 'Frequency is required' })}
                      className="form-input"
                    >
                      <option value="">Select Frequency</option>
                      <option value="weekly">Weekly / साप्ताहिक</option>
                      <option value="monthly">Monthly / मासिक</option>
                    </select>
                    {errors.frequency && <p className="form-error">{errors.frequency.message}</p>}
                  </div>

                  <div>
                    <label className="form-label">Repeat After (Days) *</label>
                    <input
                      type="number"
                      {...register('repeat_interval', { required: 'Repeat interval is required', min: 1 })}
                      className="form-input"
                      placeholder="E.g., 7 for weekly, 30 for monthly"
                    />
                    {errors.repeat_interval && <p className="form-error">{errors.repeat_interval.message}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Review Length (Days) *</label>
                    <input
                      type="number"
                      {...register('length', { required: 'Length is required', min: 1 })}
                      className="form-input"
                      placeholder="Duration for each review period"
                    />
                    {errors.length && <p className="form-error">{errors.length.message}</p>}
                  </div>

                  <div>
                    <label className="form-label">Reminder Before (Days) *</label>
                    <input
                      type="number"
                      {...register('reminder_days', { required: 'Reminder days is required', min: 1 })}
                      className="form-input"
                      placeholder="Send reminder X days before deadline"
                    />
                    {errors.reminder_days && <p className="form-error">{errors.reminder_days.message}</p>}
                  </div>
                </div>
              </div>
            </div>

            {/* Assignment Filters */}
            <div className="border-b pb-4">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Assign To Office Bearers</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="form-label">Filter By *</label>
                  <select
                    {...register('filter_type', { required: true })}
                    className="form-input"
                  >
                    <option value="all">All Active Office Bearers</option>
                    <option value="email">Specific Emails</option>
                    <option value="location">Division/District/Org District</option>
                    <option value="position">Current Position</option>
                    <option value="block">Block</option>
                  </select>
                </div>

                {filterType === 'email' && (
                  <div>
                    <label className="form-label">Email Addresses (comma-separated)</label>
                    <textarea
                      {...register('filter_emails')}
                      className="form-input"
                      rows="3"
                      placeholder="email1@example.com, email2@example.com"
                    />
                  </div>
                )}

                {filterType === 'location' && (
                  <div className="space-y-4">
                    <div>
                      <label className="form-label">Division (Optional)</label>
                      <select {...register('filter_divisions')} className="form-input">
                        <option value="">All Divisions</option>
                        {divisions.map(div => (
                          <option key={div.id} value={div.id}>
                            {div.name_english} / {div.name_marathi}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {filterType === 'position' && (
                  <div>
                    <label className="form-label">Position Names (comma-separated)</label>
                    <textarea
                      {...register('filter_positions')}
                      className="form-input"
                      rows="2"
                      placeholder="President, Secretary, District Incharge"
                    />
                  </div>
                )}

                {filterType === 'block' && (
                  <div>
                    <label className="form-label">Block Names (comma-separated)</label>
                    <textarea
                      {...register('filter_blocks')}
                      className="form-input"
                      rows="2"
                      placeholder="Block 1, Block 2, Block 3"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Document Upload */}
            <div>
              <label className="form-label">Upload Documents (Optional)</label>
              <input
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.xls,.xlsx"
                onChange={handleFileChange}
                className="form-input"
              />
              <p className="text-xs text-gray-500 mt-1">
                Upload any reference documents, templates, or guidelines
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
                onClick={() => navigate('/reviews')}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex items-center"
              >
                {loading ? <LoadingSpinner size="sm" /> : 'Create Review'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </MainLayout>
  );
};

export default ReviewForm;
