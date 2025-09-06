import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { useTheme } from '../../providers/ThemeProvider';
import { useAuthStore, useDevotionalStore, Devotional } from '../../store';
import { FirestoreService, AnalyticsService } from '../../services/firebase';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const { width } = Dimensions.get('window');

const HomeScreen = () => {
  const { theme, isDark } = useTheme();
  const { user } = useAuthStore();
  const { 
    devotionals, 
    setDevotionals, 
    setCurrentDevotional,
    favorites,
    toggleFavorite,
    markAsRead,
    isLoading,
    setLoading 
  } = useDevotionalStore();
  
  const [refreshing, setRefreshing] = useState(false);
  const [todayDevotional, setTodayDevotional] = useState<Devotional | null>(null);
  const [featuredDevotionals, setFeaturedDevotionals] = useState<Devotional[]>([]);

  useEffect(() => {
    loadDevotionals();
    AnalyticsService.logScreen('Home');
  }, []);

  useEffect(() => {
    if (devotionals.length > 0) {
      // Set today's devotional (first one for demo)
      setTodayDevotional(devotionals[0]);
      // Set featured devotionals (last 2 for demo)
      setFeaturedDevotionals(devotionals.slice(1));
    }
  }, [devotionals]);

  const loadDevotionals = async () => {
    try {
      setLoading(true);
      const data = await FirestoreService.getCollection('devotionals');
      setDevotionals(data);
    } catch (error) {
      console.error('Error loading devotionals:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDevotionals();
    setRefreshing(false);
  };

  const handleReadDevotional = (devotional: Devotional) => {
    setCurrentDevotional(devotional);
    markAsRead(devotional.id);
    AnalyticsService.logEvent('devotional_opened', {
      devotional_id: devotional.id,
      title: devotional.title,
    });
    router.push('/devotional/reader');
  };

  const handleToggleFavorite = (devotionalId: string) => {
    toggleFavorite(devotionalId);
    AnalyticsService.logEvent('devotional_favorited', {
      devotional_id: devotionalId,
    });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const getDaysSinceJoined = () => {
    if (!user?.createdAt) return 0;
    const diffTime = Math.abs(new Date().getTime() - new Date(user.createdAt).getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={[styles.header, { paddingHorizontal: theme.spacing[4] }]}>
          <View style={styles.headerContent}>
            <View>
              <Text style={[styles.greeting, { color: theme.colors.textSecondary }]}>
                {getGreeting()}
              </Text>
              <Text style={[styles.userName, { color: theme.colors.text }]}>
                {user?.displayName || 'Friend'}
              </Text>
            </View>
            <TouchableOpacity 
              style={[styles.profileButton, { backgroundColor: theme.colors.primary }]}
              onPress={() => router.push('/profile')}
            >
              <Text style={styles.profileInitial}>
                {user?.displayName?.charAt(0).toUpperCase() || 'U'}
              </Text>
            </TouchableOpacity>
          </View>
          
          {/* Stats Card */}
          <Card variant="elevated" style={styles.statsCard}>
            <View style={styles.statsContent}>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: theme.colors.primary }]}>
                  {user?.stats?.currentStreak || 0}
                </Text>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  Day Streak
                </Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: theme.colors.primary }]}>
                  {user?.stats?.totalDaysRead || 0}
                </Text>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  Days Read
                </Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: theme.colors.primary }]}>
                  {getDaysSinceJoined()}
                </Text>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  Days Joined
                </Text>
              </View>
            </View>
          </Card>
        </View>

        {/* Today's Devotional */}
        {todayDevotional && (
          <View style={[styles.section, { paddingHorizontal: theme.spacing[4] }]}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Today's Devotional
            </Text>
            
            <Card 
              variant="gradient" 
              style={styles.todayCard}
              onPress={() => handleReadDevotional(todayDevotional)}
            >
              <View style={styles.todayContent}>
                <View style={styles.todayHeader}>
                  <Text style={styles.todayCategory}>
                    {todayDevotional.category.toUpperCase()}
                  </Text>
                  <TouchableOpacity
                    onPress={() => handleToggleFavorite(todayDevotional.id)}
                    style={styles.favoriteButton}
                  >
                    <Text style={styles.favoriteIcon}>
                      {favorites.includes(todayDevotional.id) ? '❤️' : '🤍'}
                    </Text>
                  </TouchableOpacity>
                </View>
                
                <Text style={styles.todayTitle} numberOfLines={2}>
                  {todayDevotional.title}
                </Text>
                
                <Text style={styles.todayVerse} numberOfLines={3}>
                  "{todayDevotional.verse}"
                </Text>
                
                <Text style={styles.todayReference}>
                  {todayDevotional.verseReference}
                </Text>
                
                <View style={styles.todayFooter}>
                  <Text style={styles.todayReadTime}>
                    {todayDevotional.estimatedReadTime} min read
                  </Text>
                  <Text style={styles.todayAuthor}>
                    by {todayDevotional.author}
                  </Text>
                </View>
              </View>
            </Card>
          </View>
        )}

        {/* Quick Actions */}
        <View style={[styles.section, { paddingHorizontal: theme.spacing[4] }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Quick Actions
          </Text>
          
          <View style={styles.actionsGrid}>
            <TouchableOpacity 
              style={[styles.actionCard, { backgroundColor: theme.colors.card }]}
              onPress={() => router.push('/prayer')}
            >
              <Text style={styles.actionIcon}>🙏</Text>
              <Text style={[styles.actionTitle, { color: theme.colors.text }]}>
                Prayer
              </Text>
              <Text style={[styles.actionSubtitle, { color: theme.colors.textSecondary }]}>
                Requests & Journal
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.actionCard, { backgroundColor: theme.colors.card }]}
              onPress={() => router.push('/journal')}
            >
              <Text style={styles.actionIcon}>📖</Text>
              <Text style={[styles.actionTitle, { color: theme.colors.text }]}>
                Journal
              </Text>
              <Text style={[styles.actionSubtitle, { color: theme.colors.textSecondary }]}>
                Reflect & Write
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.actionCard, { backgroundColor: theme.colors.card }]}
              onPress={() => router.push('/community')}
            >
              <Text style={styles.actionIcon}>👥</Text>
              <Text style={[styles.actionTitle, { color: theme.colors.text }]}>
                Community
              </Text>
              <Text style={[styles.actionSubtitle, { color: theme.colors.textSecondary }]}>
                Share & Connect
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.actionCard, { backgroundColor: theme.colors.card }]}
              onPress={() => router.push('/explore')}
            >
              <Text style={styles.actionIcon}>🔍</Text>
              <Text style={[styles.actionTitle, { color: theme.colors.text }]}>
                Explore
              </Text>
              <Text style={[styles.actionSubtitle, { color: theme.colors.textSecondary }]}>
                Discover More
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Featured Devotionals */}
        {featuredDevotionals.length > 0 && (
          <View style={[styles.section, { paddingHorizontal: theme.spacing[4] }]}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Featured Devotionals
              </Text>
              <TouchableOpacity onPress={() => router.push('/explore')}>
                <Text style={[styles.seeAllText, { color: theme.colors.primary }]}>
                  See All
                </Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {featuredDevotionals.map((devotional) => (
                <Card
                  key={devotional.id}
                  variant="elevated"
                  style={styles.featuredCard}
                  onPress={() => handleReadDevotional(devotional)}
                >
                  <View style={styles.featuredContent}>
                    <View style={styles.featuredHeader}>
                      <Text style={[styles.featuredCategory, { color: theme.colors.primary }]}>
                        {devotional.category}
                      </Text>
                      <TouchableOpacity
                        onPress={() => handleToggleFavorite(devotional.id)}
                      >
                        <Text style={styles.featuredFavorite}>
                          {favorites.includes(devotional.id) ? '❤️' : '🤍'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                    
                    <Text style={[styles.featuredTitle, { color: theme.colors.text }]} numberOfLines={2}>
                      {devotional.title}
                    </Text>
                    
                    <Text style={[styles.featuredAuthor, { color: theme.colors.textSecondary }]}>
                      by {devotional.author}
                    </Text>
                    
                    <Text style={[styles.featuredReadTime, { color: theme.colors.textSecondary }]}>
                      {devotional.estimatedReadTime} min read
                    </Text>
                  </View>
                </Card>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Bottom Padding */}
        <View style={{ height: theme.spacing[6] }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingTop: 16,
    paddingBottom: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  greeting: {
    fontSize: 16,
    marginBottom: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitial: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  statsCard: {
    marginTop: 8,
  },
  statsContent: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#e5e5e5',
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
  todayCard: {
    marginTop: 8,
  },
  todayContent: {
    padding: 24,
  },
  todayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  todayCategory: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
    opacity: 0.9,
  },
  favoriteButton: {
    padding: 4,
  },
  favoriteIcon: {
    fontSize: 20,
  },
  todayTitle: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  todayVerse: {
    color: '#ffffff',
    fontSize: 16,
    fontStyle: 'italic',
    lineHeight: 24,
    marginBottom: 8,
    opacity: 0.95,
  },
  todayReference: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 20,
    opacity: 0.9,
  },
  todayFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  todayReadTime: {
    color: '#ffffff',
    fontSize: 12,
    opacity: 0.8,
  },
  todayAuthor: {
    color: '#ffffff',
    fontSize: 12,
    opacity: 0.8,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    width: (width - 48 - 12) / 2,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 12,
    textAlign: 'center',
  },
  featuredCard: {
    width: 200,
    marginRight: 16,
  },
  featuredContent: {
    padding: 16,
  },
  featuredHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  featuredCategory: {
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  featuredFavorite: {
    fontSize: 16,
  },
  featuredTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  featuredAuthor: {
    fontSize: 12,
    marginBottom: 4,
  },
  featuredReadTime: {
    fontSize: 12,
  },
});

export default HomeScreen;
