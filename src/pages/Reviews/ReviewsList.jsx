import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import MainLayout from '../../components/Layout/MainLayout';
import api from '../../config/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';
import { PlusIcon } from '@heroicons/react/24/outline';

const ReviewsList = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const response = await api.get('/reviews');
      setReviews(response.data);
    } catch (error) {
      toast.error('Failed to fetch reviews');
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

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Reviews</h1>
            <p className="text-gray-600 mt-1">Manage recurring review assignments</p>
          </div>
          <Link to="/reviews/create" className="btn-primary flex items-center">
            <PlusIcon className="h-5 w-5 mr-2" />
            Create Review
          </Link>
        </div>

        <div className="card">
          {reviews.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No reviews found</p>
          ) : (
            <div className="space-y-4">
              {reviews.map(review => (
                <Link
                  key={review.id}
                  to={`/reviews/${review.id}`}
                  className="block border rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-semibold text-primary">{review.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">{review.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                        <span>Frequency: {review.frequency}</span>
                        <span>•</span>
                        <span>Interval: {review.repeat_interval} days</span>
                        <span>•</span>
                        <span>Reminder: {review.reminder_days} days before</span>
                      </div>
                    </div>
                    <span className={`badge ${
                      review.status === 'completed' ? 'badge-success' :
                      review.status === 'in_progress' ? 'badge-warning' :
                      'badge-info'
                    }`}>
                      {review.status.replace('_', ' ')}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default ReviewsList;

