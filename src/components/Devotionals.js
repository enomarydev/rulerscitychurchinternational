import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { useAuth } from '../context/AuthContext';
import { getAllDevotions, getTodaysDevotion } from '../firebase/devotions';
import { 
  BookOpenIcon, 
  CheckCircleIcon, 
  HeartIcon,
  ShareIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  SparklesIcon,
  BookmarkIcon,
  ChatBubbleLeftIcon,
  UserIcon,
  ShieldCheckIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';
import {
  HeartIcon as HeartIconSolid,
  BookmarkIcon as BookmarkIconSolid
} from '@heroicons/react/24/solid';

const Devotionals = () => {
  const { user, devotionalProgress, completeDevotion, addFavoriteVerse } = useUser();
  const { currentUser, userProfile, isAdmin } = useAuth();
  const [devotions, setDevotions] = useState([]);
  const [currentDevotion, setCurrentDevotion] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState([]);
  const [reflection, setReflection] = useState('');

  // Load devotions from Firebase
  useEffect(() => {
    loadDevotions();
  }, []);

  const loadDevotions = async () => {
    setLoading(true);
    const result = await getAllDevotions();
    if (result.success && result.devotions.length > 0) {
      setDevotions(result.devotions);
      setCurrentDevotion(result.devotions[0]);
      setCurrentIndex(0);
    } else {
      // Fallback to sample data if no devotions in Firebase
      const sampleDevotions = [
        {
          id: 'sample-1',
          title: "Walking in Faith",
          verse: "Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.",
          verseReference: "Proverbs 3:5-6",
          content: `Faith is not about having all the answers—it's about trusting the One who does. When we face uncertainty, our natural instinct is to rely on our own understanding, to figure everything out ourselves. But God calls us to something deeper: complete trust in His wisdom and timing.\n\nToday, consider the areas of your life where you're trying to maintain control. What would it look like to surrender these concerns to God? Remember, walking in faith doesn't mean walking blindly—it means walking with confidence in God's character and promises.\n\nTake a moment to reflect on a time when God's plan turned out better than your own. How can this memory strengthen your faith today?`,
          author: "Sample Author",
          date: new Date(),
          createdAt: new Date()
        }
      ];
      setDevotions(sampleDevotions);
      setCurrentDevotion(sampleDevotions[0]);
      setCurrentIndex(0);
    }
    setLoading(false);
  };

  // Navigation functions
  const goToPrevious = () => {
    if (currentIndex > 0) {
      const newIndex = currentIndex - 1;
      setCurrentIndex(newIndex);
      setCurrentDevotion(devotions[newIndex]);
      resetStates();
    }
  };

  const goToNext = () => {
    if (currentIndex < devotions.length - 1) {
      const newIndex = currentIndex + 1;
      setCurrentIndex(newIndex);
      setCurrentDevotion(devotions[newIndex]);
      resetStates();
    }
  };

  const resetStates = () => {
    setIsCompleted(false);
    setIsSaved(false);
    setIsLiked(false);
    setShowComments(false);
    setComment('');
    setReflection('');
  };

  // Action handlers
  const handleComplete = () => {
    setIsCompleted(!isCompleted);
    if (!isCompleted && currentDevotion) {
      completeDevotion(currentDevotion.id);
    }
  };

  const handleSave = () => {
    setIsSaved(!isSaved);
    if (!isSaved && currentDevotion) {
      // Save to user's saved devotions (implement in UserContext)
      console.log('Saving devotion:', currentDevotion.id);
    }
  };

  const handleLike = () => {
    setIsLiked(!isLiked);
    // Implement like functionality
    console.log('Liking devotion:', currentDevotion?.id);
  };

  const handleAddComment = () => {
    if (comment.trim()) {
      const newComment = {
        id: Date.now(),
        text: comment,
        author: userProfile?.displayName || currentUser?.displayName || currentUser?.email || 'Anonymous',
        authorEmail: currentUser?.email,
        isAdmin: isAdmin,
        timestamp: new Date()
      };
      setComments([...comments, newComment]);
      setComment('');
    }
  };

  const formatDate = (date) => {
    if (!date) return 'No date';
    const dateObj = date.toDate ? date.toDate() : new Date(date);
    return dateObj.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading devotions...</p>
        </div>
      </div>
    );
  }

  if (!currentDevotion) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <BookOpenIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No Devotions Available</h2>
          <p className="text-gray-600 dark:text-gray-400">Check back later for new devotional content.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-4 sm:py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header with Navigation */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 sm:mb-8 space-y-4 sm:space-y-0">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Daily Devotionals</h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1">
              {currentIndex + 1} of {devotions.length} devotions
            </p>
          </div>
          
          {/* Navigation Controls */}
          <div className="flex items-center space-x-2">
            <button
              onClick={goToPrevious}
              disabled={currentIndex === 0}
              className="p-2 rounded-lg bg-white dark:bg-gray-800 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeftIcon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
            <button
              onClick={goToNext}
              disabled={currentIndex === devotions.length - 1}
              className="p-2 rounded-lg bg-white dark:bg-gray-800 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <ChevronRightIcon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        </div>

        {/* Main Devotion Card */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
          {/* Devotion Header */}
          <div className="bg-gradient-to-r from-primary-500 to-secondary-500 p-4 sm:p-6 text-white">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-2 sm:space-y-0">
              <div className="flex-1">
                <h2 className="text-xl sm:text-2xl font-bold mb-2">{currentDevotion.title}</h2>
                <div className="flex flex-col sm:flex-row sm:items-center space-y-1 sm:space-y-0 sm:space-x-4 text-sm opacity-90">
                  <div className="flex items-center space-x-1">
                    <CalendarIcon className="w-4 h-4" />
                    <span>{formatDate(currentDevotion.date)}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <UserIcon className="w-4 h-4" />
                    <span>{currentDevotion.author}</span>
                    {currentDevotion.authorEmail === 'enomarymusicgm@gmail.com' && (
                      <ShieldCheckIcon className="w-4 h-4 text-yellow-300" title="Admin" />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Scripture Section */}
          <div className="p-4 sm:p-6 bg-gray-50 dark:bg-gray-700 border-l-4 border-primary-500">
            <div className="flex items-start space-x-3">
              <SparklesIcon className="w-6 h-6 text-primary-500 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <blockquote className="text-base sm:text-lg text-gray-800 dark:text-gray-200 italic leading-relaxed mb-2">
                  "{currentDevotion.verse}"
                </blockquote>
                {currentDevotion.verseReference && (
                  <cite className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                    — {currentDevotion.verseReference}
                  </cite>
                )}
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="p-4 sm:p-6">
            <div className="prose prose-gray dark:prose-invert max-w-none">
              <div className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                {currentDevotion.content}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="px-4 sm:px-6 pb-4 sm:pb-6">
            <div className="flex flex-wrap gap-2 sm:gap-3">
              <button
                onClick={handleComplete}
                className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-lg transition-all ${
                  isCompleted 
                    ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200' 
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                <CheckCircleIcon className="w-4 h-4" />
                <span className="text-sm sm:text-base">{isCompleted ? 'Completed' : 'Mark Complete'}</span>
              </button>

              <button
                onClick={handleSave}
                className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-lg transition-all ${
                  isSaved 
                    ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200' 
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {isSaved ? <BookmarkIconSolid className="w-4 h-4" /> : <BookmarkIcon className="w-4 h-4" />}
                <span className="text-sm sm:text-base">{isSaved ? 'Saved' : 'Save'}</span>
              </button>

              <button
                onClick={handleLike}
                className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-lg transition-all ${
                  isLiked 
                    ? 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200' 
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {isLiked ? <HeartIconSolid className="w-4 h-4" /> : <HeartIcon className="w-4 h-4" />}
                <span className="text-sm sm:text-base">{isLiked ? 'Liked' : 'Like'}</span>
              </button>

              <button
                onClick={() => setShowComments(!showComments)}
                className="flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-all"
              >
                <ChatBubbleLeftIcon className="w-4 h-4" />
                <span className="text-sm sm:text-base">Comments ({comments.length})</span>
              </button>
            </div>
          </div>

          {/* Comments Section */}
          {showComments && (
            <div className="border-t border-gray-200 dark:border-gray-700 p-4 sm:p-6 bg-gray-50 dark:bg-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Comments</h3>
              
              {/* Add Comment */}
              <div className="mb-4">
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
                  <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                    <UserIcon className="w-4 h-4" />
                    <span>{userProfile?.displayName || currentUser?.displayName || currentUser?.email || 'Anonymous'}</span>
                    {isAdmin && <ShieldCheckIcon className="w-4 h-4 text-yellow-500" title="Admin" />}
                  </div>
                </div>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your thoughts..."
                  className="w-full mt-2 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none"
                  rows={3}
                />
                <button
                  onClick={handleAddComment}
                  disabled={!comment.trim()}
                  className="mt-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm sm:text-base"
                >
                  Add Comment
                </button>
              </div>

              {/* Comments List */}
              <div className="space-y-3">
                {comments.length === 0 ? (
                  <p className="text-gray-500 dark:text-gray-400 text-center py-4">No comments yet. Be the first to share your thoughts!</p>
                ) : (
                  comments.map((commentItem) => (
                    <div key={commentItem.id} className="bg-white dark:bg-gray-800 rounded-lg p-3 sm:p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <UserIcon className="w-4 h-4 text-gray-500" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {commentItem.author}
                        </span>
                        {commentItem.isAdmin && (
                          <ShieldCheckIcon className="w-4 h-4 text-yellow-500" title="Admin" />
                        )}
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {commentItem.timestamp.toLocaleString()}
                        </span>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300 text-sm sm:text-base">
                        {commentItem.text}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Reflection Section */}
        <div className="mt-6 sm:mt-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 sm:p-6">
          <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white mb-4">Personal Reflection</h3>
          <textarea
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            placeholder="Write your personal reflection on today's devotion..."
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
            rows={4}
          />
          <button
            onClick={() => {
              if (reflection.trim()) {
                console.log('Saving reflection:', reflection);
                // Implement save reflection functionality
              }
            }}
            disabled={!reflection.trim()}
            className="mt-3 px-4 py-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm sm:text-base"
          >
            Save Reflection
          </button>
        </div>
      </div>
    </div>
  );
};

export default Devotionals;
