import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getAllDevotions } from '../firebase/devotions';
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
  CalendarIcon,
  PaperAirplaneIcon
} from '@heroicons/react/24/outline';
import {
  HeartIcon as HeartIconSolid,
  BookmarkIcon as BookmarkIconSolid
} from '@heroicons/react/24/solid';

const Devotionals = () => {
  const { currentUser, userProfile, isAdmin } = useAuth();
  const [devotions, setDevotions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  
  // States for the current devotion's interactions
  const [isCompleted, setIsCompleted] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState([]);
  const [reflection, setReflection] = useState('');

  const loadDevotions = useCallback(async () => {
    const result = await getAllDevotions();
    if (result.success && result.devotions.length > 0) {
      setDevotions(result.devotions);
    } else {
      // Handle no devotions or error
      setDevotions([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadDevotions();
    const interval = setInterval(loadDevotions, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [loadDevotions]);

  const currentDevotion = devotions[currentIndex];

  useEffect(() => {
    if (currentDevotion) {
      // Reset/update states when devotion changes
      setIsCompleted(false); // Replace with actual user progress logic
      setIsSaved(false);
      setIsLiked(false);
      setComments(currentDevotion.comments || []);
      setReflection('');
      setShowComments(false);
    }
  }, [currentIndex, currentDevotion]);

  const navigateDevotion = (direction) => {
    if (devotions.length === 0) return;
    const newIndex = direction === 'next' 
      ? (currentIndex + 1) % devotions.length
      : (currentIndex - 1 + devotions.length) % devotions.length;
    setCurrentIndex(newIndex);
  };

  const handlePostComment = () => {
    if (comment.trim() === '') return;
    const newComment = {
      user: userProfile?.displayName || currentUser?.email,
      text: comment,
      isAdmin: isAdmin,
      timestamp: new Date(),
    };
    setComments([...comments, newComment]);
    setComment('');
    // Here you would also update the devotion in Firestore
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <SparklesIcon className="w-12 h-12 text-gray-400 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600 dark:text-gray-400">Loading devotions...</p>
        </div>
      </div>
    );
  }

  if (!currentDevotion) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <CalendarIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white">No Devotionals Available</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Check back later or contact support if you believe this is an error.</p>
          {isAdmin && <p className='mt-4'>Admin: You can add new devotionals in the admin dashboard.</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header and Navigation */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Rulers Devotional App</h1>
          <div className="flex items-center space-x-2">
            <button onClick={() => navigateDevotion('prev')} className="p-2 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
              <ChevronLeftIcon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
            <button onClick={() => navigateDevotion('next')} className="p-2 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
              <ChevronRightIcon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        </div>

        {/* Devotional Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="bg-gradient-to-r from-primary-500 to-secondary-500 p-6 text-white">
            <h2 className="text-2xl font-bold mb-1">{currentDevotion.title}</h2>
            <p className="text-sm opacity-90">{new Date(currentDevotion.date.seconds * 1000).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>

          <div className="p-6">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-primary-600 dark:text-primary-400 mb-2">Scripture Reading</h3>
              <blockquote className="border-l-4 border-primary-500 pl-4 italic">
                <p className="text-gray-800 dark:text-gray-200">"{currentDevotion.verse}"</p>
                <cite className="block text-right mt-2 text-gray-600 dark:text-gray-400">— {currentDevotion.verseReference}</cite>
              </blockquote>
            </div>

            <div className="prose dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 leading-relaxed">
              {currentDevotion.content.split('\n').map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </div>
          </div>

          {/* Action Bar */}
          <div className="p-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 flex items-center justify-around">
            <button onClick={() => setIsLiked(!isLiked)} className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors">
              {isLiked ? <HeartIconSolid className="w-6 h-6 text-red-500" /> : <HeartIcon className="w-6 h-6" />}
              <span className="hidden sm:inline">Like</span>
            </button>
            <button onClick={() => setShowComments(!showComments)} className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-primary-500 dark:hover:text-primary-400 transition-colors">
              <ChatBubbleLeftIcon className="w-6 h-6" />
              <span className="hidden sm:inline">Comment</span>
            </button>
            <button onClick={() => setIsSaved(!isSaved)} className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-yellow-500 dark:hover:text-yellow-400 transition-colors">
              {isSaved ? <BookmarkIconSolid className="w-6 h-6 text-yellow-500" /> : <BookmarkIcon className="w-6 h-6" />}
              <span className="hidden sm:inline">Save</span>
            </button>
            <button className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-green-500 dark:hover:text-green-400 transition-colors">
              <ShareIcon className="w-6 h-6" />
              <span className="hidden sm:inline">Share</span>
            </button>
          </div>

          {/* Comments Section */}
          {showComments && (
            <div className="p-6 border-t border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Comments</h3>
              <div className="space-y-4 mb-4 max-h-60 overflow-y-auto">
                {comments.map((c, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                      <UserIcon className="w-5 h-5 text-gray-500" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <p className="font-semibold text-gray-800 dark:text-white">{c.user}</p>
                        {c.isAdmin && <ShieldCheckIcon className="w-4 h-4 text-primary-500" title="Admin" />}
                      </div>
                      <p className="text-gray-600 dark:text-gray-400">{c.text}</p>
                    </div>
                  </div>
                ))}
                {comments.length === 0 && <p className='text-gray-500 dark:text-gray-400'>No comments yet.</p>}
              </div>
              <div className="flex items-center space-x-2">
                <input 
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Add a comment..."
                  className="flex-grow p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
                />
                <button onClick={handlePostComment} className="p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
                  <PaperAirplaneIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* Personal Reflection */}
          <div className="p-6 border-t border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Personal Reflection</h3>
            <textarea
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="Write your thoughts and reflections here..."
              className="w-full h-32 p-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 focus:ring-2 focus:ring-primary-500 resize-none"
            />
            <div className="text-right mt-2">
                <button className="px-4 py-2 bg-secondary-600 text-white rounded-lg hover:bg-secondary-700 font-medium transition-colors">
                    Save Reflection
                </button>
            </div>
          </div>

        </div>
        <footer className="text-center py-8 text-gray-500 dark:text-gray-400 text-sm">
          <p>Made by Rulers City Church Int'l</p>
        </footer>
      </div>
    </div>
  );
};

export default Devotionals;
