import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const UserContext = createContext();

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export const UserProvider = ({ children }) => {
  const { userProfile } = useAuth();
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('devotionalUser');
    return savedUser ? JSON.parse(savedUser) : {
      name: '',
      email: '',
      streak: 0,
      totalDevotions: 0,
      favoriteVerses: [],
      prayerRequests: [],
      completedDevotions: [],
      preferences: {
        notifications: true,
        reminderTime: '08:00',
        theme: 'light'
      }
    };
  });

  const [devotionalProgress, setDevotionalProgress] = useState(() => {
    const savedProgress = localStorage.getItem('devotionalProgress');
    return savedProgress ? JSON.parse(savedProgress) : {
      currentWeek: 1,
      currentDay: 1,
      completedToday: false
    };
  });

  useEffect(() => {
    // Load user data from localStorage
    const savedUser = localStorage.getItem('devotionalUser');
    const savedProgress = localStorage.getItem('devotionalProgress');
    
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    
    if (savedProgress) {
      setDevotionalProgress(JSON.parse(savedProgress));
    }
  }, []);

  // Effect to merge Firebase profile with local state
  useEffect(() => {
    if (userProfile) {
      setUser(prevUser => {
        const updatedUser = {
          ...prevUser, // Keep local data like progress
          name: userProfile.displayName || prevUser.name,
          email: userProfile.email || prevUser.email,
          // You can merge other fields from Firestore here if needed
        };
        localStorage.setItem('devotionalUser', JSON.stringify(updatedUser));
        return updatedUser;
      });
    }
  }, [userProfile]);

  const updateUser = (updates) => {
    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);
    localStorage.setItem('devotionalUser', JSON.stringify(updatedUser));
  };

  const updateProgress = (updates) => {
    const updatedProgress = { ...devotionalProgress, ...updates };
    setDevotionalProgress(updatedProgress);
    localStorage.setItem('devotionalProgress', JSON.stringify(updatedProgress));
  };

  const addPrayerRequest = (request) => {
    const newRequest = {
      id: Date.now(),
      text: request,
      date: new Date().toISOString(),
      answered: false
    };
    updateUser({
      prayerRequests: [...user.prayerRequests, newRequest]
    });
  };

  const markPrayerAnswered = (id) => {
    const updatedRequests = user.prayerRequests.map(request =>
      request.id === id ? { ...request, answered: true } : request
    );
    updateUser({ prayerRequests: updatedRequests });
  };

  const addFavoriteVerse = (verse) => {
    if (!user.favoriteVerses.find(v => v.reference === verse.reference)) {
      updateUser({
        favoriteVerses: [...user.favoriteVerses, { ...verse, id: Date.now() }]
      });
    }
  };

  const completeDevotion = (devotionId) => {
    if (!user.completedDevotions.includes(devotionId)) {
      updateUser({
        completedDevotions: [...user.completedDevotions, devotionId],
        totalDevotions: user.totalDevotions + 1,
        streak: devotionalProgress.completedToday ? user.streak : user.streak + 1
      });
      updateProgress({ completedToday: true });
    }
  };

  const value = {
    user,
    devotionalProgress,
    updateUser,
    updateProgress,
    addPrayerRequest,
    markPrayerAnswered,
    addFavoriteVerse,
    completeDevotion
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};
