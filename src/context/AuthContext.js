import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  sendPasswordResetEmail, 
  updateProfile,
  GoogleAuthProvider
} from 'firebase/auth';
import { auth } from '../firebase/config';
import { createOrUpdateUserProfile, getUserProfile, ROLES } from '../firebase/users';

export const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Google Auth Provider
  const googleProvider = new GoogleAuthProvider();
  
  // Sign up with email/password
  const signup = async (email, password, additionalData = {}) => {
    try {
      setError('');
      setLoading(true);
      
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update user profile with display name if provided
      if (additionalData.displayName) {
        await updateProfile(userCredential.user, {
          displayName: additionalData.displayName
        });
      }
      
      // Create or update user profile in Firestore
      const userProfileData = await createOrUpdateUserProfile(userCredential.user, additionalData);
      setUserProfile(userProfileData);
      
      return userCredential.user;
    } catch (error) {
      console.error('Signup error:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Sign in with email/password
  const login = async (email, password) => {
    try {
      setError('');
      setLoading(true);
      
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // Always create or update user profile on login
      const userProfileData = await createOrUpdateUserProfile(userCredential.user, {
        lastLoginAt: new Date().toISOString(),
        loginCount: userProfile?.loginCount ? userProfile.loginCount + 1 : 1,
        lastActiveAt: new Date().toISOString(),
        deviceInfo: {
          userAgent: navigator.userAgent,
          platform: navigator.platform,
          language: navigator.language,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
        }
      });
      setUserProfile(userProfileData);
      
      return userCredential.user;
    } catch (error) {
      console.error('Login error:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Sign in with Google
  const signInWithGoogle = async () => {
    try {
      setError('');
      setLoading(true);
      
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      // Always create or update user profile with enhanced data
      const userProfileData = await createOrUpdateUserProfile(user, {
        lastLoginAt: new Date().toISOString(),
        loginCount: userProfile?.loginCount ? userProfile.loginCount + 1 : 1,
        lastActiveAt: new Date().toISOString(),
        authProvider: 'google',
        deviceInfo: {
          userAgent: navigator.userAgent,
          platform: navigator.platform,
          language: navigator.language,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
        }
      });
      setUserProfile(userProfileData);
      
      return user;
    } catch (error) {
      console.error('Google sign in error:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Sign out
  const logout = async () => {
    try {
      await signOut(auth);
      setUserProfile(null);
    } catch (error) {
      console.error('Logout error:', error);
      setError(error.message);
      throw error;
    }
  };

  // Reset password
  const resetPassword = async (email) => {
    try {
      setError('');
      setLoading(true);
      
      await sendPasswordResetEmail(auth, email);
      return true;
    } catch (error) {
      console.error('Password reset error:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Update user profile
  const updateUserProfile = async (updates) => {
    try {
      if (!auth.currentUser) throw new Error('No user is signed in');
      
      // Update authentication profile if displayName or photoURL is being updated
      const authUpdates = {};
      if (updates.displayName) authUpdates.displayName = updates.displayName;
      if (updates.photoURL) authUpdates.photoURL = updates.photoURL;
      
      if (Object.keys(authUpdates).length > 0) {
        await updateProfile(auth.currentUser, authUpdates);
      }
      
      // Update user profile in Firestore
      const updatedProfile = await createOrUpdateUserProfile(auth.currentUser, updates);
      setUserProfile(updatedProfile);
      
      return updatedProfile;
    } catch (error) {
      console.error('Update profile error:', error);
      setError(error.message);
      throw error;
    }
  };

  // Check if user has specific role
  const hasRole = (role) => {
    if (!userProfile) return false;
    return userProfile.role === role || userProfile.role === ROLES.ADMIN;
  };

  // Check if user is admin
  const isAdmin = hasRole(ROLES.ADMIN);

  // Set up auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        if (user) {
          // User is signed in
          const userProfileData = await getUserProfile(user.uid);
          setUserProfile(userProfileData);
          
          // Update last login time if it's a new session
          const lastLogin = user.metadata?.lastSignInTime;
          if (lastLogin) {
            const lastLoginDate = new Date(lastLogin);
            const now = new Date();
            const hoursSinceLastLogin = (now - lastLoginDate) / (1000 * 60 * 60);
            
            if (hoursSinceLastLogin > 1) { // Only update if last login was more than 1 hour ago
              await createOrUpdateUserProfile(user, {
                lastLoginAt: now.toISOString()
              });
            }
          }
        } else {
          // User is signed out
          setUserProfile(null);
        }
        
        setCurrentUser(user);
        setLoading(false);
      } catch (error) {
        console.error('Auth state change error:', error);
        setError(error.message);
        setLoading(false);
      }
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  const value = {
    currentUser,
    userProfile,
    loading,
    error,
    isAdmin,
    signup,
    login,
    signInWithGoogle,
    logout,
    resetPassword,
    updateUserProfile,
    hasRole,
    ROLES
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
