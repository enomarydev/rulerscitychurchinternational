import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getUserFavorites, removeFavorite, addToFavorites } from '../../firebase/users';
import { getDevotions } from '../../firebase/devotions';
import { Link } from 'react-router-dom';
import { 
  HeartIcon, 
  BookOpenIcon, 
  CalendarDaysIcon,
  TrashIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';

const UserFavorites = () => {
  const { currentUser } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [allDevotions, setAllDevotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBy, setFilterBy] = useState('all'); // all, recent, oldest
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    loadFavorites();
    loadAllDevotions();
  }, [currentUser]);

  const loadFavorites = async () => {
    if (!currentUser) return;
    
    try {
      const userFavorites = await getUserFavorites(currentUser.uid);
      setFavorites(userFavorites || []);
    } catch (error) {
      console.error('Error loading favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAllDevotions = async () => {
    try {
      const devotions = await getDevotions();
      setAllDevotions(devotions);
    } catch (error) {
      console.error('Error loading devotions:', error);
    }
  };

  const handleRemoveFavorite = async (devotionId) => {
    try {
      await removeFavorite(currentUser.uid, devotionId);
      setFavorites(prev => prev.filter(fav => fav.devotionId !== devotionId));
    } catch (error) {
      console.error('Error removing favorite:', error);
    }
  };

  const handleAddFavorite = async (devotionId) => {
    try {
      await addToFavorites(currentUser.uid, devotionId);
      await loadFavorites(); // Reload to get updated data
      setShowAddModal(false);
    } catch (error) {
      console.error('Error adding favorite:', error);
    }
  };

  const filteredFavorites = favorites
    .filter(favorite => 
      favorite.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      favorite.content?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      switch (filterBy) {
        case 'recent':
          return new Date(b.addedAt) - new Date(a.addedAt);
        case 'oldest':
          return new Date(a.addedAt) - new Date(b.addedAt);
        default:
          return new Date(b.addedAt) - new Date(a.addedAt);
      }
    });

  const availableDevotions = allDevotions.filter(devotion => 
    !favorites.some(fav => fav.devotionId === devotion.id)
  );

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-4 sm:p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-full mb-4"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center">
              <HeartSolidIcon className="h-8 w-8 text-red-500 mr-3" />
              My Favorites
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Your saved devotions and spiritual content
            </p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Add Favorite
          </button>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search favorites..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        
        <div className="relative">
          <select
            value={filterBy}
            onChange={(e) => setFilterBy(e.target.value)}
            className="block w-full pl-3 pr-10 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="all">All Favorites</option>
            <option value="recent">Recently Added</option>
            <option value="oldest">Oldest First</option>
          </select>
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <FunnelIcon className="h-4 w-4 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Favorites Grid */}
      {filteredFavorites.length === 0 ? (
        <div className="text-center py-12">
          <HeartIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No favorites yet</h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {searchTerm ? 'No favorites match your search.' : 'Start adding devotions to your favorites.'}
          </p>
          {!searchTerm && (
            <div className="mt-6">
              <button
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Add Your First Favorite
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFavorites.map((favorite) => (
            <div key={favorite.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow duration-200">
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center">
                    <BookOpenIcon className="h-5 w-5 text-blue-600 mr-2" />
                    <span className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wide">
                      Devotion
                    </span>
                  </div>
                  <button
                    onClick={() => handleRemoveFavorite(favorite.devotionId)}
                    className="text-red-400 hover:text-red-600 transition-colors duration-200"
                    title="Remove from favorites"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
                
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
                  {favorite.title}
                </h3>
                
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3">
                  {favorite.content}
                </p>
                
                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-4">
                  <div className="flex items-center">
                    <CalendarDaysIcon className="h-4 w-4 mr-1" />
                    Added {formatDate(favorite.addedAt)}
                  </div>
                  {favorite.scripture && (
                    <span className="font-medium">{favorite.scripture}</span>
                  )}
                </div>
                
                <div className="flex items-center justify-between">
                  <Link
                    to={`/app/devotionals/${favorite.devotionId}`}
                    className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-sm font-medium"
                  >
                    Read Full Devotion →
                  </Link>
                  <HeartSolidIcon className="h-5 w-5 text-red-500" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Favorite Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white dark:bg-gray-800">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                  Add to Favorites
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <span className="sr-only">Close</span>
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="max-h-96 overflow-y-auto">
                {availableDevotions.length === 0 ? (
                  <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                    All available devotions are already in your favorites!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {availableDevotions.map((devotion) => (
                      <div key={devotion.id} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900 dark:text-white">{devotion.title}</h4>
                          <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
                            {devotion.content}
                          </p>
                          {devotion.scripture && (
                            <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                              {devotion.scripture}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => handleAddFavorite(devotion.id)}
                          className="ml-4 inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-blue-600 bg-blue-100 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50"
                        >
                          <HeartIcon className="h-4 w-4 mr-1" />
                          Add
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserFavorites;
