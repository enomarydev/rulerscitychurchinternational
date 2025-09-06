import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, googleProvider, db } from './config';

// Create user profile document in Firestore
export const createUserProfileDocument = async (userAuth, additionalData) => {
  if (!userAuth) return;
  
  const userRef = doc(db, 'users', userAuth.uid);
  const snapShot = await getDoc(userRef);
  
  if (!snapShot.exists()) {
    const { displayName, email, photoURL } = userAuth;
    const createdAt = new Date();
    
    try {
      await setDoc(userRef, {
        displayName: displayName || additionalData?.displayName || '',
        email,
        photoURL: photoURL || '',
        createdAt,
        streak: 0,
        totalDevotions: 0,
        favoriteVerses: [],
        prayerRequests: [],
        completedDevotions: [],
        preferences: {
          notifications: true,
          reminderTime: '08:00',
          theme: 'light'
        },
        ...additionalData
      });
    } catch (error) {
      console.log('Error creating user profile document', error.message);
    }
  }
  
  return userRef;
};

// Update user profile in Firestore
export const updateUserProfile = async (userId, updates) => {
  if (!userId) return;
  
  const userRef = doc(db, 'users', userId);
  try {
    await updateDoc(userRef, {
      ...updates,
      updatedAt: new Date()
    });
  } catch (error) {
    console.log('Error updating user profile', error.message);
    throw error;
  }
};

// Get user profile from Firestore
export const getUserProfile = async (userId) => {
  if (!userId) return null;
  
  const userRef = doc(db, 'users', userId);
  try {
    const snapShot = await getDoc(userRef);
    if (snapShot.exists()) {
      return { id: snapShot.id, ...snapShot.data() };
    }
    return null;
  } catch (error) {
    console.log('Error getting user profile', error.message);
    return null;
  }
};

// Sign up with email and password
export const signUpWithEmailAndPassword = async (email, password, displayName) => {
  try {
    const { user } = await createUserWithEmailAndPassword(auth, email, password);
    
    // Update the user's display name
    await updateProfile(user, { displayName });
    
    // Create user profile document
    await createUserProfileDocument(user, { displayName });
    
    return { user, error: null };
  } catch (error) {
    console.log('Error signing up with email and password', error.message);
    return { user: null, error: error.message };
  }
};

// Sign in with email and password
export const signInUserWithEmailAndPassword = async (email, password) => {
  try {
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    return { user, error: null };
  } catch (error) {
    console.log('Error signing in with email and password', error.message);
    return { user: null, error: error.message };
  }
};

// Sign in with Google
export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    
    // Create user profile document if it doesn't exist
    await createUserProfileDocument(user);
    
    return { user, error: null };
  } catch (error) {
    console.log('Error signing in with Google', error.message);
    return { user: null, error: error.message };
  }
};

// Sign out
export const signOutUser = async () => {
  try {
    await signOut(auth);
    return { error: null };
  } catch (error) {
    console.log('Error signing out', error.message);
    return { error: error.message };
  }
};

// Send password reset email
export const sendPasswordReset = async (email) => {
  try {
    await sendPasswordResetEmail(auth, email);
    return { error: null };
  } catch (error) {
    console.log('Error sending password reset email', error.message);
    return { error: error.message };
  }
};

// Auth state observer
export const onAuthStateChangedListener = (callback) => {
  return onAuthStateChanged(auth, callback);
};
