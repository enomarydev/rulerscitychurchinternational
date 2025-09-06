import { doc, setDoc, getDoc, updateDoc, serverTimestamp, collection, query, where, getDocs, onSnapshot } from 'firebase/firestore';
import { db } from './config';
import { auth } from './config';

// User roles
const ROLES = {
  USER: 'user',
  ADMIN: 'admin',
  PREMIUM: 'premium'
};

// Create or update user profile in Firestore
export const createOrUpdateUserProfile = async (user, additionalData = {}) => {
  if (!user) return null;

  const userRef = doc(db, 'users', user.uid);
  const userSnap = await getDoc(userRef);
  
  // Prepare user data
  const userData = {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName || additionalData.displayName || user.email.split('@')[0],
    photoURL: user.photoURL || additionalData.photoURL || null,
    emailVerified: user.emailVerified || false,
    phoneNumber: user.phoneNumber || additionalData.phoneNumber || null,
    providerData: user.providerData || [],
    role: ROLES.USER, // Default role
    isActive: true,
    lastLoginAt: serverTimestamp(),
    createdAt: userSnap.exists() ? userSnap.data().createdAt : serverTimestamp(),
    updatedAt: serverTimestamp(),
    preferences: {
      theme: 'system', // 'light', 'dark', 'system'
      notifications: {
        email: true,
        push: true,
        dailyDevotion: true
      },
      ...(additionalData.preferences || {})
    },
    stats: {
      devotionRead: 0,
      streak: 0,
      lastReadDate: null,
      ...(additionalData.stats || {})
    },
    ...additionalData
  };

  // Remove undefined values
  Object.keys(userData).forEach(key => userData[key] === undefined && delete userData[key]);

  // Set or update the user document
  await setDoc(userRef, userData, { merge: true });
  
  return userData;
};

// Get user profile by ID
export const getUserProfile = async (userId) => {
  if (!userId) return null;
  
  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      return { id: userSnap.id, ...userSnap.data() };
    }
    return null;
  } catch (error) {
    console.error('Error getting user profile:', error);
    return null;
  }
};

// Subscribe to user profile changes
export const subscribeToUserProfile = (userId, callback) => {
  if (!userId) return () => {};
  
  const userRef = doc(db, 'users', userId);
  
  return onSnapshot(userRef, (doc) => {
    if (doc.exists()) {
      callback({ id: doc.id, ...doc.data() });
    } else {
      callback(null);
    }
  }, (error) => {
    console.error('Error subscribing to user profile:', error);
  });
};

// Update user profile
export const updateUserProfile = async (userId, updates) => {
  if (!userId) return null;
  
  try {
    const userRef = doc(db, 'users', userId);
    const updateData = {
      ...updates,
      updatedAt: serverTimestamp()
    };
    
    await updateDoc(userRef, updateData);
    return true;
  } catch (error) {
    console.error('Error updating user profile:', error);
    return false;
  }
};

// Toggle favorite devotion
export const toggleFavoriteDevotion = async (userId, devotionId) => {
  if (!userId || !devotionId) return null;
  
  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) return null;
    
    const userData = userSnap.data();
    const favorites = userData.favorites || [];
    const isFavorite = favorites.includes(devotionId);
    
    let updatedFavorites;
    if (isFavorite) {
      updatedFavorites = favorites.filter(id => id !== devotionId);
    } else {
      updatedFavorites = [...favorites, devotionId];
    }
    
    await updateDoc(userRef, {
      favorites: updatedFavorites,
      updatedAt: serverTimestamp()
    });
    
    return !isFavorite; // Return new favorite state
  } catch (error) {
    console.error('Error toggling favorite:', error);
    return null;
  }
};

// Get user's favorite devotions
export const getUserFavorites = async (userId) => {
  if (!userId) return [];
  
  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      return userSnap.data().favorites || [];
    }
    return [];
  } catch (error) {
    console.error('Error getting user favorites:', error);
    return [];
  }
};

// Subscribe to user's favorite devotions
export const subscribeToUserFavorites = (userId, callback) => {
  if (!userId) return () => {};
  
  const userRef = doc(db, 'users', userId);
  
  return onSnapshot(userRef, (doc) => {
    if (doc.exists()) {
      const userData = doc.data();
      callback(userData.favorites || []);
    } else {
      callback([]);
    }
  }, (error) => {
    console.error('Error subscribing to user favorites:', error);
  });
};

// Track user activity
export const trackUserActivity = async (userId, activityType, metadata = {}) => {
  if (!userId || !activityType) return null;
  
  try {
    const activitiesRef = collection(db, 'users', userId, 'activities');
    
    await addDoc(activitiesRef, {
      type: activityType,
      metadata,
      timestamp: serverTimestamp()
    });
    
    return true;
  } catch (error) {
    console.error('Error tracking user activity:', error);
    return false;
  }
};

// Get user activity feed
export const getUserActivityFeed = async (userId, limit = 20) => {
  if (!userId) return [];
  
  try {
    const activitiesRef = collection(db, 'users', userId, 'activities');
    const q = query(
      activitiesRef,
      orderBy('timestamp', 'desc'),
      limit(limit)
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting user activity feed:', error);
    return [];
  }
};

// Subscribe to user activity feed
export const subscribeToUserActivityFeed = (userId, limit = 20, callback) => {
  if (!userId) return () => {};
  
  const activitiesRef = collection(db, 'users', userId, 'activities');
  const q = query(
    activitiesRef,
    orderBy('timestamp', 'desc'),
    limit(limit)
  );
  
  return onSnapshot(q, (querySnapshot) => {
    const activities = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    callback(activities);
  }, (error) => {
    console.error('Error subscribing to user activity feed:', error);
  });
};

// Check if user has specific role
export const hasRole = (user, role) => {
  if (!user || !role) return false;
  return user.role === role || user.role === ROLES.ADMIN; // Admins have all roles
};

export { ROLES };
