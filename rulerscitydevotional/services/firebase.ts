// Firebase Configuration
// Note: This would normally use environment variables
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-auth-domain",
  projectId: "your-project-id",
  storageBucket: "your-storage-bucket",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id",
  measurementId: "your-measurement-id"
};

// For now, we'll use mock services that simulate Firebase behavior
// In production, you would use actual Firebase SDK

export interface FirebaseUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
}

export interface AuthResult {
  success: boolean;
  user?: FirebaseUser;
  error?: string;
}

// Mock Authentication Service
export class AuthService {
  private static currentUser: FirebaseUser | null = null;
  private static listeners: ((user: FirebaseUser | null) => void)[] = [];

  static getCurrentUser(): FirebaseUser | null {
    return this.currentUser;
  }

  static onAuthStateChanged(callback: (user: FirebaseUser | null) => void) {
    this.listeners.push(callback);
    callback(this.currentUser); // Call immediately with current state
    
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  private static notifyListeners() {
    this.listeners.forEach(listener => listener(this.currentUser));
  }

  static async signInWithEmail(email: string, password: string): Promise<AuthResult> {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Simple validation
      if (!email || !password) {
        return { success: false, error: 'Email and password are required' };
      }
      
      if (password.length < 6) {
        return { success: false, error: 'Password must be at least 6 characters' };
      }

      const user: FirebaseUser = {
        uid: 'mock-uid-' + Date.now(),
        email,
        displayName: email.split('@')[0],
        photoURL: undefined,
      };

      this.currentUser = user;
      this.notifyListeners();
      
      return { success: true, user };
    } catch (error) {
      return { success: false, error: 'Failed to sign in' };
    }
  }

  static async signUpWithEmail(email: string, password: string, displayName: string): Promise<AuthResult> {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Simple validation
      if (!email || !password || !displayName) {
        return { success: false, error: 'All fields are required' };
      }
      
      if (password.length < 6) {
        return { success: false, error: 'Password must be at least 6 characters' };
      }

      const user: FirebaseUser = {
        uid: 'mock-uid-' + Date.now(),
        email,
        displayName,
        photoURL: undefined,
      };

      this.currentUser = user;
      this.notifyListeners();
      
      return { success: true, user };
    } catch (error) {
      return { success: false, error: 'Failed to create account' };
    }
  }

  static async signOut(): Promise<AuthResult> {
    try {
      this.currentUser = null;
      this.notifyListeners();
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Failed to sign out' };
    }
  }

  static async resetPassword(email: string): Promise<AuthResult> {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (!email) {
        return { success: false, error: 'Email is required' };
      }
      
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Failed to send reset email' };
    }
  }

  static async signInWithGoogle(): Promise<AuthResult> {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const user: FirebaseUser = {
        uid: 'mock-google-uid-' + Date.now(),
        email: 'user@gmail.com',
        displayName: 'Google User',
        photoURL: 'https://via.placeholder.com/100',
      };

      this.currentUser = user;
      this.notifyListeners();
      
      return { success: true, user };
    } catch (error) {
      return { success: false, error: 'Failed to sign in with Google' };
    }
  }
}

// Mock Firestore Service
export class FirestoreService {
  private static collections: Record<string, any[]> = {
    devotionals: [],
    users: [],
    prayers: [],
    journal: [],
  };

  static async getCollection(collection: string): Promise<any[]> {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    return this.collections[collection] || [];
  }

  static async addDocument(collection: string, data: any): Promise<string> {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const id = Date.now().toString();
    const document = { id, ...data, createdAt: new Date() };
    
    if (!this.collections[collection]) {
      this.collections[collection] = [];
    }
    
    this.collections[collection].push(document);
    return id;
  }

  static async updateDocument(collection: string, id: string, data: any): Promise<void> {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 300));
    
    if (this.collections[collection]) {
      const index = this.collections[collection].findIndex(doc => doc.id === id);
      if (index !== -1) {
        this.collections[collection][index] = {
          ...this.collections[collection][index],
          ...data,
          updatedAt: new Date(),
        };
      }
    }
  }

  static async deleteDocument(collection: string, id: string): Promise<void> {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 300));
    
    if (this.collections[collection]) {
      this.collections[collection] = this.collections[collection].filter(doc => doc.id !== id);
    }
  }

  static async getDocument(collection: string, id: string): Promise<any | null> {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 200));
    
    if (this.collections[collection]) {
      return this.collections[collection].find(doc => doc.id === id) || null;
    }
    return null;
  }
}

// Mock Analytics Service
export class AnalyticsService {
  static async logEvent(eventName: string, parameters?: Record<string, any>): Promise<void> {
    console.log('Analytics Event:', eventName, parameters);
  }

  static async setUserProperty(name: string, value: string): Promise<void> {
    console.log('User Property:', name, value);
  }

  static async setUserId(userId: string): Promise<void> {
    console.log('User ID set:', userId);
  }

  static async logScreen(screenName: string): Promise<void> {
    console.log('Screen view:', screenName);
  }
}

// Initialize mock data
const initializeMockData = () => {
  // Sample devotionals
  const sampleDevotionals = [
    {
      id: '1',
      title: 'Finding Peace in the Storm',
      content: 'When life feels overwhelming and chaotic, remember that God is your anchor. Just as Jesus calmed the storm with His words, He can bring peace to your troubled heart. Take a moment to breathe deeply and invite His presence into your situation.',
      verse: 'Peace I leave with you; my peace I give you. I do not give to you as the world gives. Do not let your hearts be troubled and do not be afraid.',
      verseReference: 'John 14:27',
      author: 'Sarah Johnson',
      category: 'Peace',
      tags: ['peace', 'anxiety', 'trust'],
      date: new Date('2024-01-15'),
      estimatedReadTime: 3,
      difficulty: 'beginner' as const,
    },
    {
      id: '2',
      title: 'The Power of Gratitude',
      content: 'Gratitude transforms our perspective and opens our hearts to see God\'s blessings in every circumstance. When we choose thankfulness, even in difficult times, we align ourselves with God\'s heart and discover joy in unexpected places.',
      verse: 'Give thanks in all circumstances; for this is God\'s will for you in Christ Jesus.',
      verseReference: '1 Thessalonians 5:18',
      author: 'Michael Chen',
      category: 'Gratitude',
      tags: ['gratitude', 'joy', 'perspective'],
      date: new Date('2024-01-16'),
      estimatedReadTime: 4,
      difficulty: 'intermediate' as const,
    },
    {
      id: '3',
      title: 'Walking in Faith',
      content: 'Faith is not the absence of doubt, but the choice to trust God despite our uncertainties. Every step of faith, no matter how small, is significant to God. He honors our willingness to trust Him even when we cannot see the full picture.',
      verse: 'Now faith is confidence in what we hope for and assurance about what we do not see.',
      verseReference: 'Hebrews 11:1',
      author: 'Emma Williams',
      category: 'Faith',
      tags: ['faith', 'trust', 'doubt'],
      date: new Date('2024-01-17'),
      estimatedReadTime: 5,
      difficulty: 'advanced' as const,
    },
  ];

  FirestoreService.collections.devotionals = sampleDevotionals;
};

// Initialize when module loads
initializeMockData();

export { firebaseConfig };
