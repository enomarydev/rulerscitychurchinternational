import React, { createContext, useContext, useState, useEffect } from 'react';
import { getTodaysDevotion, getRecentDevotions } from '../firebase/devotions';

const DevotionsContext = createContext();

export const DevotionsProvider = ({ children }) => {
  const [todaysDevotion, setTodaysDevotion] = useState(null);
  const [recentDevotions, setRecentDevotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTodaysDevotion = async () => {
    try {
      setLoading(true);
      const { success, devotion, error } = await getTodaysDevotion();
      if (success) {
        setTodaysDevotion(devotion);
      } else {
        setError(error || 'Failed to fetch today\'s devotion');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentDevotions = async () => {
    try {
      const { success, devotions, error } = await getRecentDevotions(5);
      if (success) {
        setRecentDevotions(devotions);
      } else {
        setError(error || 'Failed to fetch recent devotions');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchTodaysDevotion();
    fetchRecentDevotions();
  }, []);

  const refreshDevotions = async () => {
    await Promise.all([fetchTodaysDevotion(), fetchRecentDevotions()]);
  };

  return (
    <DevotionsContext.Provider
      value={{
        todaysDevotion,
        recentDevotions,
        loading,
        error,
        refreshDevotions,
      }}
    >
      {children}
    </DevotionsContext.Provider>
  );
};

export const useDevotions = () => {
  const context = useContext(DevotionsContext);
  if (context === undefined) {
    throw new Error('useDevotions must be used within a DevotionsProvider');
  }
  return context;
};

export default DevotionsContext;
