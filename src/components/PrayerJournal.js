import React, { useState } from 'react';
import { useUser } from '../context/UserContext';
import { 
  PlusIcon, 
  HeartIcon, 
  CheckCircleIcon,
  TrashIcon,
  CalendarDaysIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline';
import { CheckCircleIcon as CheckCircleSolidIcon } from '@heroicons/react/24/solid';

const PrayerJournal = () => {
  const { user, addPrayerRequest, markPrayerAnswered, updateUser } = useUser();
  const [newPrayer, setNewPrayer] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all'); // all, active, answered

  const handleAddPrayer = (e) => {
    e.preventDefault();
    if (newPrayer.trim()) {
      addPrayerRequest(newPrayer.trim());
      setNewPrayer('');
    }
  };

  const handleDeletePrayer = (id) => {
    const updatedRequests = user.prayerRequests.filter(request => request.id !== id);
    updateUser({ prayerRequests: updatedRequests });
  };

  const filteredPrayers = user.prayerRequests
    .filter(prayer => {
      const matchesSearch = prayer.text.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = 
        filter === 'all' || 
        (filter === 'active' && !prayer.answered) ||
        (filter === 'answered' && prayer.answered);
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const stats = {
    total: user.prayerRequests.length,
    active: user.prayerRequests.filter(p => !p.answered).length,
    answered: user.prayerRequests.filter(p => p.answered).length
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Prayer Journal
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Record your prayers and celebrate God's faithfulness
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Prayers</p>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.active}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Active</p>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.answered}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Answered</p>
            </div>
          </div>
        </div>

        {/* Add New Prayer */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Add New Prayer Request
          </h2>
          <form onSubmit={handleAddPrayer} className="space-y-4">
            <textarea
              value={newPrayer}
              onChange={(e) => setNewPrayer(e.target.value)}
              placeholder="Share your prayer request with God..."
              className="w-full h-32 p-4 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
              required
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="flex items-center space-x-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors duration-200 shadow-sm hover:shadow-md"
              >
                <PlusIcon className="w-5 h-5" />
                <span>Add Prayer</span>
              </button>
            </div>
          </form>
        </div>

        {/* Filters and Search */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
            {/* Search */}
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search prayers..."
                className="pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex space-x-2">
              {[
                { key: 'all', label: 'All' },
                { key: 'active', label: 'Active' },
                { key: 'answered', label: 'Answered' }
              ].map((filterOption) => (
                <button
                  key={filterOption.key}
                  onClick={() => setFilter(filterOption.key)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                    filter === filterOption.key
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {filterOption.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Prayer List */}
        <div className="space-y-4">
          {filteredPrayers.length > 0 ? (
            filteredPrayers.map((prayer) => (
              <div
                key={prayer.id}
                className={`bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border transition-all duration-200 ${
                  prayer.answered
                    ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/10'
                    : 'border-gray-200 dark:border-gray-700 hover:shadow-md'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-3">
                      {prayer.answered ? (
                        <CheckCircleSolidIcon className="w-5 h-5 text-green-600 dark:text-green-400" />
                      ) : (
                        <HeartIcon className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                      )}
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {new Date(prayer.date).toLocaleDateString()}
                      </span>
                      {prayer.answered && (
                        <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-medium rounded-full">
                          Answered
                        </span>
                      )}
                    </div>
                    <p className={`text-gray-900 dark:text-white leading-relaxed ${
                      prayer.answered ? 'line-through opacity-75' : ''
                    }`}>
                      {prayer.text}
                    </p>
                  </div>
                  
                  <div className="flex items-center space-x-2 ml-4">
                    {!prayer.answered && (
                      <button
                        onClick={() => markPrayerAnswered(prayer.id)}
                        className="p-2 text-gray-400 hover:text-green-600 dark:hover:text-green-400 transition-colors duration-200"
                        title="Mark as answered"
                      >
                        <CheckCircleIcon className="w-5 h-5" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDeletePrayer(prayer.id)}
                      className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors duration-200"
                      title="Delete prayer"
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <CalendarDaysIcon className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                {searchTerm || filter !== 'all' ? 'No prayers found' : 'No prayers yet'}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {searchTerm || filter !== 'all' 
                  ? 'Try adjusting your search or filter criteria.'
                  : 'Start your prayer journey by adding your first prayer request.'
                }
              </p>
              {!searchTerm && filter === 'all' && (
                <button
                  onClick={() => document.querySelector('textarea').focus()}
                  className="inline-flex items-center space-x-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors duration-200"
                >
                  <PlusIcon className="w-5 h-5" />
                  <span>Add Your First Prayer</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PrayerJournal;
