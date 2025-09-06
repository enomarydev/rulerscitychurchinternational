import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  limit,
  where,
  serverTimestamp,
  onSnapshot,
  Timestamp,
  getDoc
} from 'firebase/firestore';
import { db } from './config';

// Collection reference
const devotionsCollection = collection(db, 'devotions');

// Add a new devotion (admin only)
export const addDevotion = async (devotionData) => {
  try {
    const docRef = await addDoc(devotionsCollection, {
      ...devotionData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      isActive: true
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Error adding devotion:', error);
    return { success: false, error: error.message };
  }
};

// Get all devotions
export const getAllDevotions = async () => {
  try {
    const q = query(
      devotionsCollection, 
      where('isActive', '==', true),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    const devotions = [];
    
    querySnapshot.forEach((doc) => {
      devotions.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    return { success: true, devotions };
  } catch (error) {
    console.error('Error getting devotions:', error);
    return { success: false, error: error.message };
  }
};

// Get a single devotion by ID
export const getDevotion = async (devotionId) => {
  try {
    if (!devotionId) return { success: false, error: 'Missing devotionId' };
    const ref = doc(db, 'devotions', devotionId);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      return { success: false, error: 'Devotion not found' };
    }
    const data = snap.data();
    return {
      success: true,
      devotion: {
        id: snap.id,
        ...data,
        // Normalize date field to JS Date when present (handling Timestamp)
        date: data?.date?.toDate ? data.date.toDate() : data?.date || null
      }
    };
  } catch (error) {
    console.error('Error getting devotion:', error);
    return { success: false, error: error.message };
  }
};

// Get today's devotion
export const getTodaysDevotion = async () => {
  try {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    
    const q = query(
      devotionsCollection,
      where('isActive', '==', true),
      where('date', '>=', startOfDay),
      where('date', '<', endOfDay),
      limit(1)
    );
    
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return {
        success: true,
        devotion: {
          id: doc.id,
          ...doc.data()
        }
      };
    }
    
    // If no devotion for today, get the latest one
    const latestQuery = query(
      devotionsCollection,
      where('isActive', '==', true),
      orderBy('createdAt', 'desc'),
      limit(1)
    );
    
    const latestSnapshot = await getDocs(latestQuery);
    
    if (!latestSnapshot.empty) {
      const doc = latestSnapshot.docs[0];
      return {
        success: true,
        devotion: {
          id: doc.id,
          ...doc.data()
        }
      };
    }
    
    return { success: true, devotion: null };
  } catch (error) {
    console.error('Error getting today\'s devotion:', error);
    return { success: false, error: error.message };
  }
};

// Real-time subscription to devotions
export const subscribeToDevotions = (callback) => {
  const q = query(
    devotionsCollection,
    where('isActive', '==', true),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const devotions = [];
    snapshot.forEach((doc) => {
      devotions.push({
        id: doc.id,
        ...doc.data()
      });
    });
    callback(devotions);
  });
};

// Real-time subscription to today's devotion
export const subscribeToTodaysDevotion = (callback) => {
  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  
  const q = query(
    devotionsCollection,
    where('isActive', '==', true),
    where('date', '>=', Timestamp.fromDate(startOfDay)),
    where('date', '<', Timestamp.fromDate(endOfDay)),
    orderBy('date', 'desc'),
    limit(1)
  );

  return onSnapshot(q, (snapshot) => {
    if (!snapshot.empty) {
      const doc = snapshot.docs[0];
      callback({
        id: doc.id,
        ...doc.data()
      });
    } else {
      // If no devotion for today, get the latest one
      const latestQuery = query(
        devotionsCollection,
        where('isActive', '==', true),
        orderBy('createdAt', 'desc'),
        limit(1)
      );
      
      onSnapshot(latestQuery, (latestSnapshot) => {
        if (!latestSnapshot.empty) {
          const latestDoc = latestSnapshot.docs[0];
          callback({
            id: latestDoc.id,
            ...latestDoc.data()
          });
        } else {
          callback(null);
        }
      });
    }
  });
};

// Subscribe to real-time updates for a single devotion
export const subscribeToDevotion = (id, onUpdate, onError) => {
  if (!id) {
    console.error('No devotion ID provided for subscription');
    return () => {};
  }
  
  try {
    const docRef = doc(db, 'devotions', id);
    
    return onSnapshot(docRef, 
      (docSnapshot) => {
        if (!docSnapshot) {
          console.error('No snapshot received from Firestore');
          if (onError) onError(new Error('No snapshot received'));
          return;
        }
        
        if (docSnapshot.exists()) {
          const data = docSnapshot.data();
          onUpdate({
            id: docSnapshot.id,
            ...data,
            // Convert Firestore timestamp to JavaScript Date
            date: data?.date?.toDate?.() || data?.date || null,
            createdAt: data?.createdAt?.toDate?.() || data?.createdAt || null,
            updatedAt: data?.updatedAt?.toDate?.() || data?.updatedAt || null
          });
        } else {
          console.log('Devotion document does not exist:', id);
          onUpdate(null);
        }
      },
      (error) => {
        console.error('Error in devotion subscription:', error);
        if (onError) onError(error);
      }
    );
  } catch (error) {
    console.error('Error in subscribeToDevotion:', error);
    if (onError) onError(error);
    return () => {}; // Return no-op function for cleanup
  }
};

// Update a devotion (admin only)
export const updateDevotion = async (devotionId, updates) => {
  try {
    const devotionRef = doc(db, 'devotions', devotionId);
    await updateDoc(devotionRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error updating devotion:', error);
    return { success: false, error: error.message };
  }
};

// Delete a devotion (admin only) - soft delete
export const deleteDevotion = async (devotionId) => {
  try {
    const devotionRef = doc(db, 'devotions', devotionId);
    await updateDoc(devotionRef, {
      isActive: false,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error deleting devotion:', error);
    return { success: false, error: error.message };
  }
};

// Get recent devotions (limited number)
export const getRecentDevotions = async (limitCount = 10) => {
  try {
    const q = query(
      devotionsCollection,
      where('isActive', '==', true),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    
    const querySnapshot = await getDocs(q);
    const devotions = [];
    
    querySnapshot.forEach((doc) => {
      devotions.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    return { success: true, devotions };
  } catch (error) {
    console.error('Error getting recent devotions:', error);
    return { success: false, error: error.message };
  }
};

// Add a comment to a devotion
export const addComment = async (devotionId, { text }, author) => {
  try {
    if (!devotionId) throw new Error('Missing devotionId');
    if (!text || !text.trim()) throw new Error('Comment text is required');

    const commentsRef = collection(db, 'devotions', devotionId, 'comments');

    const payload = {
      text: text.trim(),
      createdAt: serverTimestamp(),
      author: {
        uid: author?.uid || null,
        displayName: author?.displayName || 'Anonymous',
        photoURL: author?.photoURL || null,
        role: author?.role || 'user'
      }
    };

    const docRef = await addDoc(commentsRef, payload);
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Error adding comment:', error);
    return { success: false, error: error.message };
  }
};

// Subscribe to comments of a devotion in real-time
export const subscribeToComments = (devotionId, callback) => {
  if (!devotionId) {
    console.error('No devotionId provided for comments subscription');
    return () => {};
  }

  try {
    const commentsRef = collection(db, 'devotions', devotionId, 'comments');
    const q = query(commentsRef, orderBy('createdAt', 'asc'));

    return onSnapshot(q, 
      (snapshot) => {
        if (!snapshot) {
          console.error('No comments snapshot received');
          return;
        }
        
        const comments = [];
        snapshot.forEach((doc) => {
          try {
            const data = doc.data();
            comments.push({
              id: doc.id,
              ...data,
              // Ensure dates are properly converted
              createdAt: data.createdAt?.toDate?.() || data.createdAt || null
            });
          } catch (docError) {
            console.error('Error processing comment:', docError);
          }
        });
        
        callback(comments);
      },
      (error) => {
        console.error('Error in comments subscription:', error);
        // Still call the callback with empty array to handle UI state
        if (error.code === 'permission-denied') {
          console.warn('User does not have permission to view comments');
        }
        callback([]);
      }
    );
  } catch (error) {
    console.error('Error setting up comments subscription:', error);
    // Call with empty array to reset UI state
    callback([]);
    return () => {}; // Return no-op function for cleanup
  }
};
