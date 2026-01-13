import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import MainLayout from '../components/Layout/MainLayout';
import api from '../config/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from 'react-toastify';

const MyReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyReviews();
  }, []);

  const fetchMyReviews = async () => {
    try {
      const response = await api.get('/reviews/my-reviews');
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
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Reviews</h1>
          <p className="text-gray-600 mt-1">Reviews assigned to you</p>
        </div>

        <div className="card">
          {reviews.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No reviews assigned</p>
          ) : (
            <div className="space-y-4">
              {reviews.map(review => (
                <div
                  key={review.id}
                  className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <Link to={`/reviews/${review.id}`} className="text-lg font-semibold text-primary hover:underline">
                        {review.name}
                      </Link>
                      <p className="text-sm text-gray-600 mt-1">{review.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                        <span>Frequency: {review.frequency}</span>
                        <span>•</span>
                        <span>Assigned: {new Date(review.assigned_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className={`badge ${
                        review.status === 'completed' ? 'badge-success' :
                        review.status === 'in_progress' ? 'badge-warning' :
                        'badge-info'
                      }`}>
                        {review.status.replace('_', ' ')}
                      </span>
                      {review.status !== 'completed' && (
                        <Link
                          to={`/reviews/submit/${review.id}`}
                          className="text-sm btn-primary px-3 py-1"
                        >
                          Submit Review
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default MyReviews;

