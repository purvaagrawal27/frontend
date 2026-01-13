import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import MainLayout from '../../components/Layout/MainLayout';
import api from '../../config/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';
import { PlusIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

const OfficeBearersList = () => {
  const [officeBearers, setOfficeBearers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchOfficeBearers();
  }, [filterStatus]);

  const fetchOfficeBearers = async () => {
    try {
      setLoading(true);
      let url = '/office-bearers';
      if (filterStatus !== 'all') {
        url += `?status=${filterStatus}`;
      }
      const response = await api.get(url);
      setOfficeBearers(response.data);
    } catch (error) {
      toast.error('Failed to fetch office bearers');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    if (!window.confirm('Are you sure you want to approve this office bearer?')) return;
    
    try {
      await api.post(`/office-bearers/${id}/approve`, { status: 'approved' });
      toast.success('Office bearer approved successfully');
      fetchOfficeBearers();
    } catch (error) {
      toast.error('Failed to approve office bearer');
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Are you sure you want to reject this office bearer?')) return;
    
    try {
      await api.post(`/office-bearers/${id}/approve`, { status: 'rejected' });
      toast.success('Office bearer rejected');
      fetchOfficeBearers();
    } catch (error) {
      toast.error('Failed to reject office bearer');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this office bearer? This action cannot be undone.')) return;
    
    try {
      await api.delete(`/office-bearers/${id}`);
      toast.success('Office bearer deleted successfully');
      fetchOfficeBearers();
    } catch (error) {
      toast.error('Failed to delete office bearer');
    }
  };

  const filteredOfficeBearers = officeBearers.filter(ob =>
    ob.full_name_english.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ob.full_name_marathi.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ob.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Office Bearers</h1>
            <p className="text-gray-600 mt-1">Manage office bearers and their profiles</p>
          </div>
          <Link to="/office-bearers/create" className="btn-primary flex items-center">
            <PlusIcon className="h-5 w-5 mr-2" />
            Create Office Bearer
          </Link>
        </div>

        {/* Filters */}
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 pl-12 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
              />
            </div>

            {/* Status Filter */}
            <div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="form-input"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending Approval</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>

        {/* Office Bearers List */}
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Division/District
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredOfficeBearers.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                      No office bearers found
                    </td>
                  </tr>
                ) : (
                  filteredOfficeBearers.map((bearer) => (
                    <tr key={bearer.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {bearer.full_name_english}
                        </div>
                        <div className="text-sm text-gray-500">
                          {bearer.full_name_marathi}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{bearer.email}</div>
                        <div className="text-sm text-gray-500">{bearer.mobile_number}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{bearer.division_name || 'N/A'}</div>
                        <div className="text-sm text-gray-500">{bearer.district_name || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`badge ${
                          bearer.approval_status === 'approved' ? 'badge-success' :
                          bearer.approval_status === 'pending' ? 'badge-warning' :
                          'badge-danger'
                        }`}>
                          {bearer.approval_status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <Link
                          to={`/office-bearers/${bearer.id}`}
                          className="text-primary hover:underline"
                        >
                          View
                        </Link>
                        {bearer.approval_status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(bearer.id)}
                              className="text-green-600 hover:underline"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleReject(bearer.id)}
                              className="text-red-600 hover:underline"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => handleDelete(bearer.id)}
                          className="text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default OfficeBearersList;

