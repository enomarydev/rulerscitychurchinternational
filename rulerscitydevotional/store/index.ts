import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Types
export interface User {
  id: string;
  email: string;
  displayName: string;
  photoURL?: string;
  preferences: UserPreferences;
  stats: UserStats;
  createdAt: Date;
  lastActiveAt: Date;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  notificationsEnabled: boolean;
  dailyReminderTime: string;
  audioPreferences: {
    enabled: boolean;
    voiceType: 'male' | 'female';
    speed: number;
  };
  language: string;
  fontSize: 'small' | 'medium' | 'large';
}

export interface UserStats {
  totalDaysRead: number;
  currentStreak: number;
  longestStreak: number;
  favoritesCount: number;
  totalReadingTime: number; // in minutes
  completedDevotionals: string[];
  achievements: Achievement[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  iconName: string;
  unlockedAt: Date;
  category: 'reading' | 'streak' | 'sharing' | 'prayer';
}

export interface Devotional {
  id: string;
  title: string;
  content: string;
  verse: string;
  verseReference: string;
  author: string;
  category: string;
  tags: string[];
  date: Date;
  audioUrl?: string;
  imageUrl?: string;
  estimatedReadTime: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  isBookmarked?: boolean;
  isRead?: boolean;
  readingProgress?: number;
}

export interface PrayerRequest {
  id: string;
  title: string;
  description: string;
  category: 'personal' | 'family' | 'health' | 'work' | 'community' | 'world';
  isPrivate: boolean;
  isAnswered: boolean;
  createdAt: Date;
  answeredAt?: Date;
  userId: string;
  prayerCount: number;
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  mood: 'grateful' | 'hopeful' | 'peaceful' | 'struggling' | 'joyful';
  tags: string[];
  devotionalId?: string;
  createdAt: Date;
  userId: string;
}

// Auth Store
interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  updateUserPreferences: (preferences: Partial<UserPreferences>) => void;
  updateUserStats: (stats: Partial<UserStats>) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setLoading: (isLoading) => set({ isLoading }),
      updateUserPreferences: (preferences) => {
        const user = get().user;
        if (user) {
          set({
            user: {
              ...user,
              preferences: { ...user.preferences, ...preferences },
            },
          });
        }
      },
      updateUserStats: (stats) => {
        const user = get().user;
        if (user) {
          set({
            user: {
              ...user,
              stats: { ...user.stats, ...stats },
            },
          });
        }
      },
      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// Devotionals Store
interface DevotionalStore {
  devotionals: Devotional[];
  currentDevotional: Devotional | null;
  favorites: string[];
  readDevotionals: string[];
  searchQuery: string;
  selectedCategory: string;
  isLoading: boolean;
  error: string | null;
  setDevotionals: (devotionals: Devotional[]) => void;
  setCurrentDevotional: (devotional: Devotional | null) => void;
  toggleFavorite: (devotionalId: string) => void;
  markAsRead: (devotionalId: string) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  getFilteredDevotionals: () => Devotional[];
}

export const useDevotionalStore = create<DevotionalStore>()(
  persist(
    (set, get) => ({
      devotionals: [],
      currentDevotional: null,
      favorites: [],
      readDevotionals: [],
      searchQuery: '',
      selectedCategory: 'all',
      isLoading: false,
      error: null,
      setDevotionals: (devotionals) => set({ devotionals }),
      setCurrentDevotional: (currentDevotional) => set({ currentDevotional }),
      toggleFavorite: (devotionalId) => {
        const favorites = get().favorites;
        const newFavorites = favorites.includes(devotionalId)
          ? favorites.filter(id => id !== devotionalId)
          : [...favorites, devotionalId];
        set({ favorites: newFavorites });
      },
      markAsRead: (devotionalId) => {
        const readDevotionals = get().readDevotionals;
        if (!readDevotionals.includes(devotionalId)) {
          set({ readDevotionals: [...readDevotionals, devotionalId] });
        }
      },
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      getFilteredDevotionals: () => {
        const { devotionals, searchQuery, selectedCategory } = get();
        return devotionals.filter(devotional => {
          const matchesSearch = devotional.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                               devotional.content.toLowerCase().includes(searchQuery.toLowerCase());
          const matchesCategory = selectedCategory === 'all' || devotional.category === selectedCategory;
          return matchesSearch && matchesCategory;
        });
      },
    }),
    {
      name: 'devotional-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// Prayer Store
interface PrayerStore {
  prayerRequests: PrayerRequest[];
  myPrayers: PrayerRequest[];
  isLoading: boolean;
  error: string | null;
  setPrayerRequests: (prayers: PrayerRequest[]) => void;
  setMyPrayers: (prayers: PrayerRequest[]) => void;
  addPrayerRequest: (prayer: Omit<PrayerRequest, 'id' | 'createdAt' | 'prayerCount'>) => void;
  updatePrayerRequest: (id: string, updates: Partial<PrayerRequest>) => void;
  deletePrayerRequest: (id: string) => void;
  prayForRequest: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const usePrayerStore = create<PrayerStore>()(
  persist(
    (set, get) => ({
      prayerRequests: [],
      myPrayers: [],
      isLoading: false,
      error: null,
      setPrayerRequests: (prayerRequests) => set({ prayerRequests }),
      setMyPrayers: (myPrayers) => set({ myPrayers }),
      addPrayerRequest: (prayer) => {
        const newPrayer: PrayerRequest = {
          ...prayer,
          id: Date.now().toString(),
          createdAt: new Date(),
          prayerCount: 0,
        };
        set({ myPrayers: [...get().myPrayers, newPrayer] });
      },
      updatePrayerRequest: (id, updates) => {
        const myPrayers = get().myPrayers.map(prayer =>
          prayer.id === id ? { ...prayer, ...updates } : prayer
        );
        set({ myPrayers });
      },
      deletePrayerRequest: (id) => {
        const myPrayers = get().myPrayers.filter(prayer => prayer.id !== id);
        set({ myPrayers });
      },
      prayForRequest: (id) => {
        const prayerRequests = get().prayerRequests.map(prayer =>
          prayer.id === id ? { ...prayer, prayerCount: prayer.prayerCount + 1 } : prayer
        );
        set({ prayerRequests });
      },
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
    }),
    {
      name: 'prayer-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// Journal Store
interface JournalStore {
  entries: JournalEntry[];
  isLoading: boolean;
  error: string | null;
  setEntries: (entries: JournalEntry[]) => void;
  addEntry: (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => void;
  updateEntry: (id: string, updates: Partial<JournalEntry>) => void;
  deleteEntry: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useJournalStore = create<JournalStore>()(
  persist(
    (set, get) => ({
      entries: [],
      isLoading: false,
      error: null,
      setEntries: (entries) => set({ entries }),
      addEntry: (entry) => {
        const newEntry: JournalEntry = {
          ...entry,
          id: Date.now().toString(),
          createdAt: new Date(),
        };
        set({ entries: [newEntry, ...get().entries] });
      },
      updateEntry: (id, updates) => {
        const entries = get().entries.map(entry =>
          entry.id === id ? { ...entry, ...updates } : entry
        );
        set({ entries });
      },
      deleteEntry: (id) => {
        const entries = get().entries.filter(entry => entry.id !== id);
        set({ entries });
      },
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
    }),
    {
      name: 'journal-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// App Settings Store
interface AppStore {
  theme: 'light' | 'dark' | 'system';
  isFirstLaunch: boolean;
  hasSeenOnboarding: boolean;
  networkStatus: boolean;
  lastSyncTime: Date | null;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setFirstLaunch: (isFirst: boolean) => void;
  setHasSeenOnboarding: (hasSeen: boolean) => void;
  setNetworkStatus: (status: boolean) => void;
  setLastSyncTime: (time: Date) => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      theme: 'system',
      isFirstLaunch: true,
      hasSeenOnboarding: false,
      networkStatus: true,
      lastSyncTime: null,
      setTheme: (theme) => set({ theme }),
      setFirstLaunch: (isFirstLaunch) => set({ isFirstLaunch }),
      setHasSeenOnboarding: (hasSeenOnboarding) => set({ hasSeenOnboarding }),
      setNetworkStatus: (networkStatus) => set({ networkStatus }),
      setLastSyncTime: (lastSyncTime) => set({ lastSyncTime }),
    }),
    {
      name: 'app-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
