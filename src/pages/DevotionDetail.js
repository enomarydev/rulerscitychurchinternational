import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDevotion, subscribeToDevotion, subscribeToComments, addComment } from '../firebase/devotions';
import { ArrowLeftIcon, PencilIcon, CheckBadgeIcon } from '@heroicons/react/24/outline';
import { format } from 'date-fns';

const DevotionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin, currentUser, userProfile } = useAuth();
  const [devotion, setDevotion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState('');
  const [posting, setPosting] = useState(false);

  // Helper function to safely format dates
  const safeFormatDate = (date, formatStr = 'MMMM d, yyyy') => {
    try {
      if (!date) return 'No date';
      const dateObj = date instanceof Date ? date : date?.toDate?.() || new Date(date);
      return isNaN(dateObj.getTime()) ? 'Invalid date' : format(dateObj, formatStr);
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid date';
    }
  };

  // Helper function to get ISO string safely
  const safeToISOString = (date) => {
    try {
      if (!date) return '';
      const dateObj = date instanceof Date ? date : date?.toDate?.() || new Date(date);
      return isNaN(dateObj.getTime()) ? '' : dateObj.toISOString();
    } catch (error) {
      console.error('Error converting date to ISO string:', error);
      return '';
    }
  };

  useEffect(() => {
    let unsubscribe = () => {};
    
    const handleDevotionUpdate = (data) => {
      if (data) {
        setDevotion(data);
      } else {
        setError('Devotion not found');
      }
      setLoading(false);
    };

    const handleError = (err) => {
      console.error('Error loading devotion:', err);
      setError('Failed to load devotion. Please try again.');
      setLoading(false);
    };

    // First try to get the devotion directly
    const loadDevotion = async () => {
      try {
        const result = await getDevotion(id);
        if (result?.success) {
          setDevotion(result.devotion);
          setLoading(false);
        } else {
          setError(result?.error || 'Devotion not found');
          setLoading(false);
        }
      } catch (err) {
        console.error('Error loading devotion:', err);
        setError('Failed to load devotion');
        setLoading(false);
      }
    };

    // Load initial data
    loadDevotion();

    // Then subscribe to real-time updates
    try {
      unsubscribe = subscribeToDevotion(id, handleDevotionUpdate, handleError);
    } catch (err) {
      console.error('Error setting up subscription:', err);
      // If subscription fails, we already have the initial data
    }

    // Cleanup subscription on unmount
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [id]);

  // Subscribe to comments in real-time
  useEffect(() => {
    if (!id) return;
    const unsubComments = subscribeToComments(id, (items) => setComments(items));
    return () => {
      if (unsubComments) unsubComments();
    };
  }, [id]);

  const handlePostComment = async (e) => {
    e.preventDefault();
    setCommentError('');
    if (!currentUser) {
      setCommentError('You must be logged in to comment.');
      return;
    }
    const text = commentText.trim();
    if (!text) {
      setCommentError('Please enter a comment.');
      return;
    }
    try {
      setPosting(true);
      await addComment(id, { text }, {
        uid: currentUser.uid,
        displayName: userProfile?.displayName || currentUser.email?.split('@')[0] || 'User',
        photoURL: userProfile?.photoURL || currentUser.photoURL || null,
        role: userProfile?.role || 'user'
      });
      setCommentText('');
    } catch (err) {
      console.error('Failed to post comment:', err);
      setCommentError('Failed to post comment. Please try again.');
    } finally {
      setPosting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error || !devotion) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center p-6 max-w-md">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            {error || 'Devotion Not Found'}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            The devotion you're looking for doesn't exist or may have been removed.
          </p>
          <button
            onClick={() => navigate('/devotions')}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Back to Devotions
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-1" />
            Back to Devotions
          </button>
          
          {isAdmin && (
            <Link
              to={`/devotions/${id}/edit`}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <PencilIcon className="h-4 w-4 mr-2" />
              Edit Devotion
            </Link>
          )}
        </div>

        <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden">
          {devotion.imageUrl && (
            <div className="h-64 overflow-hidden">
              <img 
                src={devotion.imageUrl} 
                alt={devotion.title} 
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>
          )}
          
          <div className="p-8">
            <div className="flex flex-col sm:flex-row justify-between items-start mb-6 gap-4">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  {devotion.title}
                </h1>
                {devotion.scripture && (
                  <p className="text-lg text-gray-600 dark:text-gray-300 italic">
                    {devotion.scripture}
                  </p>
                )}
              </div>
              
              <div className="text-right">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {safeFormatDate(devotion.date)}
                </p>
                {devotion.author && (
                  <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                    {devotion.author}
                  </p>
                )}
              </div>
            </div>
            
            <div className="prose dark:prose-invert max-w-none">
              <div 
                className="text-gray-700 dark:text-gray-300 whitespace-pre-line"
                dangerouslySetInnerHTML={{ 
                  __html: (devotion.content || '').replace(/\n/g, '<br />') 
                }} 
              />
            </div>
            
            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center">
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {devotion.author || 'Anonymous'}
                  </p>
                  <div className="flex flex-wrap gap-x-1 text-sm text-gray-500 dark:text-gray-400">
                    <time dateTime={safeToISOString(devotion.date)}>
                      {safeFormatDate(devotion.date)}
                    </time>
                    {devotion.content && (
                      <>
                        <span aria-hidden="true">•</span>
                        <span>{Math.ceil(devotion.content.split(/\s+/).length / 200)} min read</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Comments Section */}
            <div className="mt-10">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Comments</h2>

              {/* Comment form */}
              <div className="mb-6">
                {currentUser ? (
                  <form onSubmit={handlePostComment} className="space-y-3">
                    <textarea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      rows={3}
                      className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 p-3 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Write a comment..."
                    />
                    {commentError && (
                      <p className="text-sm text-red-600 dark:text-red-400">{commentError}</p>
                    )}
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={posting}
                        className="inline-flex items-center px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        {posting ? 'Posting...' : 'Post Comment'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Please <Link to="/auth" className="text-blue-600 dark:text-blue-400 underline">sign in</Link> to comment.
                  </p>
                )}
              </div>

              {/* Comments list */}
              <ul className="space-y-4">
                {comments.length === 0 && (
                  <li className="text-sm text-gray-500 dark:text-gray-400">No comments yet. Be the first to comment!</li>
                )}
                {comments.map((c) => (
                  <li key={c.id} className="flex items-start gap-3">
                    {/* Avatar */}
                    {c.author?.photoURL ? (
                      <img src={c.author.photoURL} alt={c.author?.displayName || 'User'} className="h-9 w-9 rounded-full object-cover" />
                    ) : (
                      <div className="h-9 w-9 rounded-full bg-gray-300 dark:bg-gray-700 flex items-center justify-center text-gray-700 dark:text-gray-200 text-sm font-medium">
                        {(c.author?.displayName || 'U').charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{c.author?.displayName || 'User'}</span>
                        {c.author?.role === 'admin' && (
                          <span className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400">
                            <CheckBadgeIcon className="h-4 w-4" />
                            Verified
                          </span>
                        )}
                        {c.createdAt && (
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            • {safeFormatDate(c.createdAt, 'PP p')}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-gray-800 dark:text-gray-200 whitespace-pre-line">{c.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DevotionDetail;
