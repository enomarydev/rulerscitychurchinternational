import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { CameraIcon, PencilIcon, CheckIcon, XIcon } from '@heroicons/react/24/outline';
import { uploadBytes, ref as storageRef, getDownloadURL } from 'firebase/storage';
import { storage } from '../../firebase/config';
import { v4 as uuidv4 } from 'uuid';

const UserProfile = () => {
  const { currentUser, userProfile, updateUserProfile, loading, error } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    phoneNumber: '',
    photoURL: ''
  });
  const [uploading, setUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [saveStatus, setSaveStatus] = useState({ type: '', message: '' });

  // Initialize form data when userProfile changes
  useEffect(() => {
    if (userProfile) {
      setFormData({
        displayName: userProfile.displayName || '',
        email: currentUser?.email || '',
        phoneNumber: userProfile.phoneNumber || '',
        photoURL: userProfile.photoURL || ''
      });
      setPreviewImage(userProfile.photoURL || '');
    }
  }, [userProfile, currentUser]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file type
      if (!file.type.match('image.*')) {
        setSaveStatus({ type: 'error', message: 'Please select an image file' });
        return;
      }
      
      // Check file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        setSaveStatus({ type: 'error', message: 'Image size should be less than 5MB' });
        return;
      }
      
      setSelectedFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async (file) => {
    if (!file) return null;
    
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${currentUser.uid}-${uuidv4()}.${fileExt}`;
      const fileRef = storageRef(storage, `profile-photos/${fileName}`);
      
      await uploadBytes(fileRef, file);
      const downloadURL = await getDownloadURL(fileRef);
      
      return downloadURL;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);
    setSaveStatus({ type: '', message: '' });
    
    try {
      const updates = { ...formData };
      
      // Upload new image if selected
      if (selectedFile) {
        const downloadURL = await uploadImage(selectedFile);
        updates.photoURL = downloadURL;
      }
      
      // Update profile
      await updateUserProfile(updates);
      
      setSaveStatus({ type: 'success', message: 'Profile updated successfully!' });
      setIsEditing(false);
      setSelectedFile(null);
    } catch (error) {
      console.error('Error updating profile:', error);
      setSaveStatus({ type: 'error', message: error.message });
    } finally {
      setUploading(false);
      
      // Clear success message after 3 seconds
      if (saveStatus.type === 'success') {
        setTimeout(() => {
          setSaveStatus({ type: '', message: '' });
        }, 3000);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Sign in to view your profile</h2>
        <p className="text-gray-600 dark:text-gray-300">Please sign in to access your profile information.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold">My Profile</h1>
              <p className="text-blue-100">Manage your account information</p>
            </div>
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-lg transition-colors"
              >
                <PencilIcon className="h-4 w-4 mr-2" />
                Edit Profile
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => setIsEditing(false)}
                  className="inline-flex items-center px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-lg transition-colors"
                >
                  <XIcon className="h-4 w-4 mr-1" />
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={uploading}
                  className="inline-flex items-center px-4 py-2 bg-white text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
                >
                  {uploading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckIcon className="h-4 w-4 mr-1" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Status Message */}
        {saveStatus.message && (
          <div className={`px-6 pt-4 ${saveStatus.type === 'error' ? 'text-red-600' : 'text-green-600'}`}>
            {saveStatus.message}
          </div>
        )}

        {/* Profile Content */}
        <div className="p-6">
          <div className="flex flex-col md:flex-row gap-8">
            {/* Left Column - Avatar */}
            <div className="md:w-1/3 flex flex-col items-center">
              <div className="relative group">
                <div className="w-40 h-40 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden border-4 border-white dark:border-gray-800 shadow-lg">
                  {previewImage ? (
                    <img 
                      src={previewImage} 
                      alt={formData.displayName || 'User'} 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.displayName || 'User')}&background=4f46e5&color=fff&size=256`;
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600 text-white text-5xl font-bold">
                      {(formData.displayName || 'U').charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                
                {isEditing && (
                  <label className="absolute bottom-2 right-2 bg-white p-2 rounded-full shadow-lg cursor-pointer hover:bg-gray-100 transition-colors">
                    <CameraIcon className="h-5 w-5 text-gray-700" />
                    <input 
                      type="file" 
                      className="hidden" 
                      accept="image/*"
                      onChange={handleImageChange}
                      disabled={uploading}
                    />
                  </label>
                )}
              </div>
              
              <div className="mt-4 text-center">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {formData.displayName || 'Anonymous User'}
                </h2>
                <p className="text-gray-500 dark:text-gray-400">
                  {userProfile?.role === 'admin' ? 'Administrator' : 'Member'}
                </p>
                
                {!isEditing && (
                  <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                    <p>Member since {new Date(userProfile?.createdAt?.toDate?.() || new Date()).toLocaleDateString()}</p>
                  </div>
                )}
              </div>
            </div>
            
            {/* Right Column - Profile Info */}
            <div className="md:w-2/3">
              <form onSubmit={handleSubmit}>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
                      Personal Information
                    </h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label htmlFor="displayName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Full Name
                        </label>
                        {isEditing ? (
                          <input
                            type="text"
                            id="displayName"
                            name="displayName"
                            value={formData.displayName}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            placeholder="Your name"
                            required
                          />
                        ) : (
                          <p className="text-gray-900 dark:text-white">{formData.displayName || 'Not set'}</p>
                        )}
                      </div>
                      
                      <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Email Address
                        </label>
                        <p className="text-gray-900 dark:text-white">{formData.email}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {currentUser?.emailVerified ? 'Verified' : 'Not verified'}
                        </p>
                      </div>
                      
                      <div>
                        <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Phone Number
                        </label>
                        {isEditing ? (
                          <input
                            type="tel"
                            id="phoneNumber"
                            name="phoneNumber"
                            value={formData.phoneNumber}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            placeholder="+1 (555) 000-0000"
                          />
                        ) : (
                          <p className="text-gray-900 dark:text-white">{formData.phoneNumber || 'Not set'}</p>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {userProfile?.preferences && (
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
                        Preferences
                      </h3>
                      
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Theme
                          </label>
                          <div className="flex items-center space-x-4">
                            {['light', 'dark', 'system'].map((theme) => (
                              <label key={theme} className="inline-flex items-center">
                                <input
                                  type="radio"
                                  name="theme"
                                  checked={userProfile.preferences.theme === theme}
                                  onChange={() => updateUserProfile({ 
                                    preferences: { 
                                      ...userProfile.preferences, 
                                      theme 
                                    } 
                                  })}
                                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600"
                                  disabled={!isEditing}
                                />
                                <span className="ml-2 text-gray-700 dark:text-gray-300 capitalize">
                                  {theme}
                                </span>
                              </label>
                            ))}
                          </div>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Notifications
                          </label>
                          
                          <div className="space-y-2">
                            {Object.entries(userProfile.preferences.notifications || {}).map(([key, value]) => (
                              <div key={key} className="flex items-center justify-between">
                                <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">
                                  {key.replace(/([A-Z])/g, ' $1').trim()}
                                </span>
                                <button
                                  type="button"
                                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${value ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'}`}
                                  role="switch"
                                  aria-checked={value}
                                  onClick={() => updateUserProfile({
                                    preferences: {
                                      ...userProfile.preferences,
                                      notifications: {
                                        ...userProfile.preferences.notifications,
                                        [key]: !value
                                      }
                                    }
                                  })}
                                  disabled={!isEditing}
                                >
                                  <span
                                    aria-hidden="true"
                                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${value ? 'translate-x-5' : 'translate-x-0'}`}
                                  />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {isEditing && (
                    <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex justify-end space-x-3">
                        <button
                          type="button"
                          onClick={() => setIsEditing(false)}
                          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                          disabled={uploading}
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                          disabled={uploading}
                        >
                          {uploading ? 'Saving...' : 'Save Changes'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
