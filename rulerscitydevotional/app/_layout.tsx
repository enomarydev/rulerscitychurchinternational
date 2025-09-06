import { DarkTheme, DefaultTheme, ThemeProvider as NavigationThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect } from 'react';

import { useColorScheme } from '@/hooks/useColorScheme';
import { ThemeProvider } from '../providers/ThemeProvider';
import { AuthService } from '../services/firebase';
import { useAuthStore } from '../store';

// Create a client
const queryClient = new QueryClient();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { setUser, setLoading } = useAuthStore();

  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    // Listen to auth state changes
    const unsubscribe = AuthService.onAuthStateChanged((user) => {
      if (user) {
        setUser({
          id: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
          preferences: {
            theme: 'system',
            notificationsEnabled: true,
            dailyReminderTime: '08:00',
            audioPreferences: {
              enabled: false,
              voiceType: 'female',
              speed: 1,
            },
            language: 'en',
            fontSize: 'medium',
          },
          stats: {
            totalDaysRead: 0,
            currentStreak: 0,
            longestStreak: 0,
            favoritesCount: 0,
            totalReadingTime: 0,
            completedDevotionals: [],
            achievements: [],
          },
          createdAt: new Date(),
          lastActiveAt: new Date(),
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  if (!loaded) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <NavigationThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <Stack
            screenOptions={{
              headerShown: false,
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="splash" options={{ headerShown: false }} />
            <Stack.Screen name="auth/signup" options={{ headerShown: false }} />
            <Stack.Screen name="auth/login" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="devotional/reader" options={{ headerShown: false }} />
            <Stack.Screen name="prayer/index" options={{ headerShown: false }} />
            <Stack.Screen name="journal/index" options={{ headerShown: false }} />
            <Stack.Screen name="journal/new" options={{ headerShown: false }} />
            <Stack.Screen name="profile/index" options={{ headerShown: false }} />
            <Stack.Screen name="settings/index" options={{ headerShown: false }} />
            <Stack.Screen name="+not-found" />
          </Stack>
          <StatusBar style="auto" />
        </NavigationThemeProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
