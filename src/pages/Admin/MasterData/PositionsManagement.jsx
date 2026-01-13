import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import MainLayout from '../../../components/Layout/MainLayout';
import api from '../../../config/api';
import LoadingSpinner from '../../../components/LoadingSpinner';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';

const PositionsManagement = () => {
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPosition, setEditingPosition] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    name_marathi: '',
    code: '',
    display_order: 0,
    is_active: true
  });

  useEffect(() => {
    fetchPositions();
  }, []);

  const fetchPositions = async () => {
    try {
      setLoading(true);
      const response = await api.get('/master/positions/admin');
      setPositions(response.data);
    } catch (error) {
      toast.error('Failed to fetch positions');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingPosition) {
        await api.put(`/master/positions/${editingPosition.id}`, formData);
        toast.success('Position updated successfully');
      } else {
        await api.post('/master/positions', formData);
        toast.success('Position created successfully');
      }
      
      fetchPositions();
      closeModal();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this position? It will be soft deleted.')) return;
    
    try {
      await api.delete(`/master/positions/${id}`);
      toast.success('Position deleted successfully');
      fetchPositions();
    } catch (error) {
      toast.error('Failed to delete position');
    }
  };

  const openModal = (position = null) => {
    if (position) {
      setEditingPosition(position);
      setFormData({
        name: position.name,
        name_marathi: position.name_marathi || '',
        code: position.code,
        display_order: position.display_order,
        is_active: position.is_active
      });
    } else {
      setEditingPosition(null);
      setFormData({
        name: '',
        name_marathi: '',
        code: '',
        display_order: 0,
        is_active: true
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingPosition(null);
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
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-text-dark">Positions Management</h1>
            <p className="text-gray-600 mt-1">Manage position types (President, Secretary, etc.)</p>
          </div>
          <button onClick={() => openModal()} className="btn-primary flex items-center">
            <PlusIcon className="h-5 w-5 mr-2" />
            Add Position
          </button>
        </div>

        {/* Positions Table */}
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Order
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name (English)
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name (Marathi)
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Code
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
                {positions.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                      No positions found
                    </td>
                  </tr>
                ) : (
                  positions.map((position) => (
                    <tr 
                      key={position.id} 
                      className={`hover:bg-gray-50 ${position.deleted_at ? 'bg-red-50' : ''}`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {position.display_order}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{position.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{position.name_marathi || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <code className="text-xs bg-gray-100 px-2 py-1 rounded">{position.code}</code>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {position.deleted_at ? (
                          <span className="badge badge-danger">Deleted</span>
                        ) : position.is_active ? (
                          <span className="badge badge-success">Active</span>
                        ) : (
                          <span className="badge badge-warning">Inactive</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        {!position.deleted_at && (
                          <>
                            <button
                              onClick={() => openModal(position)}
                              className="text-primary hover:text-text-dark"
                            >
                              <PencilIcon className="h-5 w-5 inline" />
                            </button>
                            <button
                              onClick={() => handleDelete(position.id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              <TrashIcon className="h-5 w-5 inline" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-2xl font-bold text-text-dark">
                  {editingPosition ? 'Edit Position' : 'Add New Position'}
                </h2>
              </div>
              
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

                  <div>
                    <label className="form-label">Code *</label>
                    <input
                      type="text"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
                      className="form-input"
                      required
                      placeholder="e.g., president"
                    />
                    <p className="text-xs text-gray-500 mt-1">Unique identifier (lowercase, underscores)</p>
                  </div>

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
                        className="form-checkbox h-4 w-4 text-primary rounded focus:ring-primary"
                      />
                      <span className="text-sm font-medium text-gray-700">Active</span>
                    </label>
                  </div>
                </div>

                <div className="flex space-x-4 pt-4 border-t">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary flex-1"
                  >
                    {editingPosition ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default PositionsManagement;

