import React, { createContext, useContext, useState, useEffect } from 'react';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Configure Google Sign-In
    GoogleSignin.configure({
      webClientId: '122754021792-example.apps.googleusercontent.com', // From Firebase Console
    });

    // Subscribe to authentication state changes
    const unsubscribe = auth().onAuthStateChanged(async (user) => {
      setUser(user);
      
      if (user) {
        // Load user profile from Firestore
        try {
          const userDoc = await firestore()
            .collection('users')
            .doc(user.uid)
            .get();
          
          if (userDoc.exists) {
            setUserProfile(userDoc.data());
          } else {
            // Create user profile if it doesn't exist
            const profile = {
              displayName: user.displayName || '',
              email: user.email,
              photoURL: user.photoURL || '',
              createdAt: firestore.FieldValue.serverTimestamp(),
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
            
            await firestore()
              .collection('users')
              .doc(user.uid)
              .set(profile);
            
            setUserProfile(profile);
          }
        } catch (error) {
          console.error('Error loading user profile:', error);
        }
      } else {
        setUserProfile(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signUp = async (email, password, displayName) => {
    setLoading(true);
    setError(null);
    
    try {
      const { user } = await auth().createUserWithEmailAndPassword(email, password);
      
      // Update user profile
      await user.updateProfile({
        displayName: displayName,
      });
      
      setLoading(false);
      return { success: true, user };
    } catch (error) {
      setError(error.message);
      setLoading(false);
      return { success: false, error: error.message };
    }
  };

  const signIn = async (email, password) => {
    setLoading(true);
    setError(null);
    
    try {
      const { user } = await auth().signInWithEmailAndPassword(email, password);
      setLoading(false);
      return { success: true, user };
    } catch (error) {
      setError(error.message);
      setLoading(false);
      return { success: false, error: error.message };
    }
  };

  const signInWithGoogle = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Check if your device supports Google Play
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      
      // Get the users ID token
      const { idToken } = await GoogleSignin.signIn();
      
      // Create a Google credential with the token
      const googleCredential = auth.GoogleAuthProvider.credential(idToken);
      
      // Sign-in the user with the credential
      const { user } = await auth().signInWithCredential(googleCredential);
      
      setLoading(false);
      return { success: true, user };
    } catch (error) {
      setError(error.message);
      setLoading(false);
      return { success: false, error: error.message };
    }
  };

  const signOut = async () => {
    setLoading(true);
    setError(null);
    
    try {
      await auth().signOut();
      await GoogleSignin.signOut();
      setUser(null);
      setUserProfile(null);
      setLoading(false);
      return { success: true };
    } catch (error) {
      setError(error.message);
      setLoading(false);
      return { success: false, error: error.message };
    }
  };

  const resetPassword = async (email) => {
    setError(null);
    
    try {
      await auth().sendPasswordResetEmail(email);
      return { success: true };
    } catch (error) {
      setError(error.message);
      return { success: false, error: error.message };
    }
  };

  const updateProfile = async (updates) => {
    if (!user) return { success: false, error: 'No user logged in' };
    
    setError(null);
    
    try {
      await firestore()
        .collection('users')
        .doc(user.uid)
        .update({
          ...updates,
          updatedAt: firestore.FieldValue.serverTimestamp()
        });
      
      // Reload user profile
      const userDoc = await firestore()
        .collection('users')
        .doc(user.uid)
        .get();
      
      if (userDoc.exists) {
        setUserProfile(userDoc.data());
      }
      
      return { success: true };
    } catch (error) {
      setError(error.message);
      return { success: false, error: error.message };
    }
  };

  const clearError = () => {
    setError(null);
  };

  const value = {
    user,
    userProfile,
    loading,
    error,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    resetPassword,
    updateProfile,
    clearError
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
