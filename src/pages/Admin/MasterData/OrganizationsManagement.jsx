import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import MainLayout from '../../../components/Layout/MainLayout';
import api from '../../../config/api';
import LoadingSpinner from '../../../components/LoadingSpinner';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';

const OrganizationsManagement = () => {
  const [orgTypes, setOrgTypes] = useState([]);
  const [subOrgs, setSubOrgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('types'); // 'types' or 'sub'
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    name_marathi: '',
    code: '',
    organization_type_id: '',
    display_order: 0,
    is_active: true
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [typesRes, subOrgsRes] = await Promise.all([
        api.get('/master/organization-types/admin'),
        api.get('/master/sub-organizations/admin')
      ]);
      setOrgTypes(typesRes.data);
      setSubOrgs(subOrgsRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (activeTab === 'types') {
        const data = {
          name: formData.name,
          name_marathi: formData.name_marathi,
          display_order: formData.display_order,
          is_active: formData.is_active
        };
        
        if (editingItem) {
          await api.put(`/master/organization-types/${editingItem.id}`, data);
          toast.success('Organization type updated');
        } else {
          await api.post('/master/organization-types', data);
          toast.success('Organization type created');
        }
      } else {
        if (editingItem) {
          await api.put(`/master/sub-organizations/${editingItem.id}`, formData);
          toast.success('Sub-organization updated');
        } else {
          await api.post('/master/sub-organizations', formData);
          toast.success('Sub-organization created');
        }
      }
      
      fetchData();
      closeModal();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id, type) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    
    try {
      if (type === 'orgType') {
        await api.delete(`/master/organization-types/${id}`);
      } else {
        await api.delete(`/master/sub-organizations/${id}`);
      }
      toast.success('Deleted successfully');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const openModal = (item = null, type = 'types') => {
    setActiveTab(type);
    if (item) {
      setEditingItem(item);
      setFormData({
        name: item.name,
        name_marathi: item.name_marathi || '',
        code: item.code || '',
        organization_type_id: item.organization_type_id || '',
        display_order: item.display_order,
        is_active: item.is_active
      });
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        name_marathi: '',
        code: '',
        organization_type_id: '',
        display_order: 0,
        is_active: true
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingItem(null);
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
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-text-dark">Organizations Management</h1>
          <p className="text-gray-600 mt-1">Manage organization types and sub-organizations</p>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('types')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'types'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Organization Types ({orgTypes.filter(o => !o.deleted_at).length})
            </button>
            <button
              onClick={() => setActiveTab('sub')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'sub'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Sub-Organizations ({subOrgs.filter(o => !o.deleted_at).length})
            </button>
          </nav>
        </div>

        {/* Organization Types Table */}
        {activeTab === 'types' && (
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Organization Types</h2>
              <button onClick={() => openModal(null, 'types')} className="btn-primary flex items-center">
                <PlusIcon className="h-5 w-5 mr-2" />
                Add Type
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name (English)</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name (Marathi)</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {orgTypes.map((type) => (
                    <tr key={type.id} className={type.deleted_at ? 'bg-red-50' : 'hover:bg-gray-50'}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{type.display_order}</td>
                      <td className="px-6 py-4 whitespace-nowrap font-medium">{type.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{type.name_marathi || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {type.deleted_at ? (
                          <span className="badge badge-danger">Deleted</span>
                        ) : type.is_active ? (
                          <span className="badge badge-success">Active</span>
                        ) : (
                          <span className="badge badge-warning">Inactive</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                        {!type.deleted_at && (
                          <>
                            <button onClick={() => openModal(type, 'types')} className="text-primary hover:text-text-dark">
                              <PencilIcon className="h-5 w-5 inline" />
                            </button>
                            <button onClick={() => handleDelete(type.id, 'orgType')} className="text-red-600 hover:text-red-900">
                              <TrashIcon className="h-5 w-5 inline" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Sub-Organizations Table */}
        {activeTab === 'sub' && (
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Sub-Organizations</h2>
              <button onClick={() => openModal(null, 'sub')} className="btn-primary flex items-center">
                <PlusIcon className="h-5 w-5 mr-2" />
                Add Sub-Organization
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name (English)</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name (Marathi)</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {subOrgs.map((org) => (
                    <tr key={org.id} className={org.deleted_at ? 'bg-red-50' : 'hover:bg-gray-50'}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{org.org_type_name}</td>
                      <td className="px-6 py-4 whitespace-nowrap font-medium">{org.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{org.name_marathi || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <code className="text-xs bg-gray-100 px-2 py-1 rounded">{org.code}</code>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {org.deleted_at ? (
                          <span className="badge badge-danger">Deleted</span>
                        ) : org.is_active ? (
                          <span className="badge badge-success">Active</span>
                        ) : (
                          <span className="badge badge-warning">Inactive</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                        {!org.deleted_at && (
                          <>
                            <button onClick={() => openModal(org, 'sub')} className="text-primary hover:text-text-dark">
                              <PencilIcon className="h-5 w-5 inline" />
                            </button>
                            <button onClick={() => handleDelete(org.id, 'subOrg')} className="text-red-600 hover:text-red-900">
                              <TrashIcon className="h-5 w-5 inline" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b">
                <h2 className="text-2xl font-bold text-text-dark">
                  {editingItem ? 'Edit' : 'Add'} {activeTab === 'types' ? 'Organization Type' : 'Sub-Organization'}
                </h2>
              </div>
              
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeTab === 'sub' && (
                    <div className="md:col-span-2">
                      <label className="form-label">Organization Type *</label>
                      <select
                        value={formData.organization_type_id}
                        onChange={(e) => setFormData({ ...formData, organization_type_id: e.target.value })}
                        className="form-input"
                        required
                      >
                        <option value="">Select Type</option>
                        {orgTypes.filter(t => !t.deleted_at).map(type => (
                          <option key={type.id} value={type.id}>{type.name}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="form-label">Name (English) *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="form-input"
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label">Name (Marathi)</label>
                    <input
                      type="text"
                      value={formData.name_marathi}
                      onChange={(e) => setFormData({ ...formData, name_marathi: e.target.value })}
                      className="form-input"
                    />
                  </div>

                  {activeTab === 'sub' && (
                    <div>
                      <label className="form-label">Code *</label>
                      <input
                        type="text"
                        value={formData.code}
                        onChange={(e) => setFormData({ ...formData, code: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
                        className="form-input"
                        required
                        placeholder="e.g., mpcc"
                      />
                    </div>
                  )}

                  <div>
                    <label className="form-label">Display Order</label>
                    <input
                      type="number"
                      value={formData.display_order}
                      onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) })}
                      className="form-input"
                      min="0"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.is_active}
                        onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                        className="form-checkbox h-4 w-4 text-primary rounded"
                      />
                      <span className="text-sm font-medium">Active</span>
                    </label>
                  </div>
                </div>

                <div className="flex space-x-4 pt-4 border-t">
                  <button type="button" onClick={closeModal} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" className="btn-primary flex-1">{editingItem ? 'Update' : 'Create'}</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default OrganizationsManagement;

