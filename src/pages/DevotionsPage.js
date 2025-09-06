import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { subscribeToDevotions } from '../firebase/devotions';
import DevotionCard from '../components/devotional/DevotionCard';
import { PlusIcon } from '@heroicons/react/24/outline';

const DevotionsPage = () => {
  const [devotions, setDevotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser, isAdmin } = useAuth();

  useEffect(() => {
    // Subscribe to real-time updates
    const unsubscribe = subscribeToDevotions((fetchedDevotions) => {
      setDevotions(fetchedDevotions);
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Daily Devotions</h1>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              {devotions.length} devotions available
            </p>
          </div>
          
          {isAdmin && (
            <Link
              to="/devotions/new"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <PlusIcon className="-ml-1 mr-2 h-5 w-5" />
              New Devotion
            </Link>
          )}
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {devotions.map((devotion) => (
            <Link to={`/devotions/${devotion.id}`} key={devotion.id} className="block">
              <DevotionCard devotion={devotion} />
            </Link>
          ))}
        </div>

        {devotions.length === 0 && (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">No devotions found</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Check back later for new devotions.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DevotionsPage;
