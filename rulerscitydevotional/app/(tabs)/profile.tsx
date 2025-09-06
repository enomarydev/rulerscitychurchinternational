import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../providers/ThemeProvider';
import { useAuthStore } from '../../store';
import { AuthService, AnalyticsService } from '../../services/firebase';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const { width } = Dimensions.get('window');

const ProfileScreen = () => {
  const { theme, isDark, toggleTheme, setTheme } = useTheme();
  const { user, updateUserPreferences, logout } = useAuthStore();
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    AnalyticsService.logScreen('Profile');
  }, []);

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            await AuthService.signOut();
            logout();
            AnalyticsService.logEvent('user_signed_out');
            router.replace('/splash');
            setLoading(false);
          },
        },
      ]
    );
  };

  const handleNotificationToggle = (enabled: boolean) => {
    updateUserPreferences({ notificationsEnabled: enabled });
    AnalyticsService.logEvent('notifications_toggled', { enabled });
  };

  const handleAudioToggle = (enabled: boolean) => {
    updateUserPreferences({
      audioPreferences: {
        ...user?.preferences.audioPreferences,
        enabled,
      },
    });
    AnalyticsService.logEvent('audio_toggled', { enabled });
  };

  const getAchievementProgress = () => {
    if (!user?.stats) return 0;
    const totalPossible = 10; // Total number of achievements
    return (user.stats.achievements.length / totalPossible) * 100;
  };

  const getStreakBadge = () => {
    const streak = user?.stats.currentStreak || 0;
    if (streak >= 30) return { emoji: '🔥', title: 'Streak Master', color: '#EF4444' };
    if (streak >= 14) return { emoji: '⭐', title: 'Dedicated', color: '#F59E0B' };
    if (streak >= 7) return { emoji: '💪', title: 'Consistent', color: '#10B981' };
    return { emoji: '🌱', title: 'Growing', color: '#8B5CF6' };
  };

  const formatJoinDate = () => {
    if (!user?.createdAt) return 'Recently';
    return new Date(user.createdAt).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  };

  const achievements = [
    { id: 1, title: 'First Steps', description: 'Complete your first devotional', icon: '👶', unlocked: true },
    { id: 2, title: 'Week Warrior', description: '7-day reading streak', icon: '📅', unlocked: (user?.stats.currentStreak || 0) >= 7 },
    { id: 3, title: 'Prayer Champion', description: 'Add 10 prayer requests', icon: '🙏', unlocked: false },
    { id: 4, title: 'Journal Keeper', description: 'Write 20 journal entries', icon: '📖', unlocked: false },
    { id: 5, title: 'Community Helper', description: 'Pray for 50 requests', icon: '🤝', unlocked: false },
    { id: 6, title: 'Faithful Friend', description: '30-day reading streak', icon: '🔥', unlocked: (user?.stats.currentStreak || 0) >= 30 },
  ];

  const streakBadge = getStreakBadge();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={[styles.header, { paddingHorizontal: theme.spacing[4] }]}>
          <Card variant="gradient" style={styles.profileCard}>
            <View style={styles.profileContent}>
              <View style={styles.profileInfo}>
                <View style={styles.avatarContainer}>
                  <Text style={styles.avatar}>
                    {user?.displayName?.charAt(0).toUpperCase() || 'U'}
                  </Text>
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{user?.displayName || 'User'}</Text>
                  <Text style={styles.userEmail}>{user?.email || 'user@example.com'}</Text>
                  <Text style={styles.joinDate}>Member since {formatJoinDate()}</Text>
                </View>
              </View>
              
              <View style={styles.streakBadgeContainer}>
                <Text style={styles.streakEmoji}>{streakBadge.emoji}</Text>
                <Text style={styles.streakTitle}>{streakBadge.title}</Text>
                <Text style={styles.streakDays}>{user?.stats.currentStreak || 0} days</Text>
              </View>
            </View>
          </Card>
        </View>

        {/* Quick Stats */}
        <View style={[styles.section, { paddingHorizontal: theme.spacing[4] }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Your Journey
          </Text>
          
          <View style={styles.statsGrid}>
            <Card variant="elevated" style={styles.statCard}>
              <Text style={[styles.statNumber, { color: theme.colors.primary }]}>
                {user?.stats.totalDaysRead || 0}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Days Read
              </Text>
            </Card>
            
            <Card variant="elevated" style={styles.statCard}>
              <Text style={[styles.statNumber, { color: theme.colors.primary }]}>
                {user?.stats.longestStreak || 0}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Best Streak
              </Text>
            </Card>
            
            <Card variant="elevated" style={styles.statCard}>
              <Text style={[styles.statNumber, { color: theme.colors.primary }]}>
                {user?.stats.favoritesCount || 0}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Favorites
              </Text>
            </Card>
            
            <Card variant="elevated" style={styles.statCard}>
              <Text style={[styles.statNumber, { color: theme.colors.primary }]}>
                {Math.round((user?.stats.totalReadingTime || 0) / 60)}h
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Reading Time
              </Text>
            </Card>
          </View>
        </View>

        {/* Achievements */}
        <View style={[styles.section, { paddingHorizontal: theme.spacing[4] }]}>
          <View style={styles.achievementsHeader}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Achievements
            </Text>
            <Text style={[styles.achievementProgress, { color: theme.colors.textSecondary }]}>
              {achievements.filter(a => a.unlocked).length}/{achievements.length}
            </Text>
          </View>
          
          <View style={styles.achievementsList}>
            {achievements.slice(0, 4).map((achievement) => (
              <View
                key={achievement.id}
                style={[
                  styles.achievementItem,
                  {
                    backgroundColor: achievement.unlocked ? theme.colors.card : theme.colors.surfaceSecondary,
                    opacity: achievement.unlocked ? 1 : 0.6,
                  },
                ]}
              >
                <Text style={styles.achievementIcon}>{achievement.icon}</Text>
                <View style={styles.achievementInfo}>
                  <Text style={[styles.achievementTitle, { color: theme.colors.text }]}>
                    {achievement.title}
                  </Text>
                  <Text style={[styles.achievementDescription, { color: theme.colors.textSecondary }]}>
                    {achievement.description}
                  </Text>
                </View>
                {achievement.unlocked && (
                  <Text style={styles.achievementCheck}>✓</Text>
                )}
              </View>
            ))}
          </View>
          
          <Button
            title="View All Achievements"
            onPress={() => router.push('/achievements')}
            variant="outline"
            style={styles.viewAllButton}
          />
        </View>

        {/* Settings */}
        <View style={[styles.section, { paddingHorizontal: theme.spacing[4] }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Settings
          </Text>
          
          <Card variant="elevated" style={styles.settingsCard}>
            {/* Theme Setting */}
            <TouchableOpacity style={styles.settingItem} onPress={() => router.push('/settings/theme')}>
              <View style={styles.settingLeft}>
                <Text style={styles.settingIcon}>🎨</Text>
                <View style={styles.settingInfo}>
                  <Text style={[styles.settingTitle, { color: theme.colors.text }]}>
                    Appearance
                  </Text>
                  <Text style={[styles.settingDescription, { color: theme.colors.textSecondary }]}>
                    {isDark ? 'Dark' : 'Light'} theme
                  </Text>
                </View>
              </View>
              <Text style={[styles.settingArrow, { color: theme.colors.textSecondary }]}>›</Text>
            </TouchableOpacity>
            
            <View style={[styles.settingDivider, { backgroundColor: theme.colors.border }]} />
            
            {/* Notifications */}
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Text style={styles.settingIcon}>🔔</Text>
                <View style={styles.settingInfo}>
                  <Text style={[styles.settingTitle, { color: theme.colors.text }]}>
                    Notifications
                  </Text>
                  <Text style={[styles.settingDescription, { color: theme.colors.textSecondary }]}>
                    Daily reminders and updates
                  </Text>
                </View>
              </View>
              <Switch
                value={user?.preferences.notificationsEnabled || false}
                onValueChange={handleNotificationToggle}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                thumbColor={isDark ? '#ffffff' : '#f4f3f4'}
              />
            </View>
            
            <View style={[styles.settingDivider, { backgroundColor: theme.colors.border }]} />
            
            {/* Audio */}
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Text style={styles.settingIcon}>🔊</Text>
                <View style={styles.settingInfo}>
                  <Text style={[styles.settingTitle, { color: theme.colors.text }]}>
                    Audio Devotionals
                  </Text>
                  <Text style={[styles.settingDescription, { color: theme.colors.textSecondary }]}>
                    Listen to narrated content
                  </Text>
                </View>
              </View>
              <Switch
                value={user?.preferences.audioPreferences.enabled || false}
                onValueChange={handleAudioToggle}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                thumbColor={isDark ? '#ffffff' : '#f4f3f4'}
              />
            </View>
          </Card>
        </View>

        {/* Quick Actions */}
        <View style={[styles.section, { paddingHorizontal: theme.spacing[4] }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Quick Actions
          </Text>
          
          <View style={styles.actionsGrid}>
            <TouchableOpacity
              style={[styles.actionItem, { backgroundColor: theme.colors.card }]}
              onPress={() => router.push('/settings')}
            >
              <Text style={styles.actionIcon}>⚙️</Text>
              <Text style={[styles.actionTitle, { color: theme.colors.text }]}>Settings</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.actionItem, { backgroundColor: theme.colors.card }]}
              onPress={() => router.push('/support')}
            >
              <Text style={styles.actionIcon}>❓</Text>
              <Text style={[styles.actionTitle, { color: theme.colors.text }]}>Help</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.actionItem, { backgroundColor: theme.colors.card }]}
              onPress={() => router.push('/feedback')}
            >
              <Text style={styles.actionIcon}>💭</Text>
              <Text style={[styles.actionTitle, { color: theme.colors.text }]}>Feedback</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.actionItem, { backgroundColor: theme.colors.card }]}
              onPress={() => router.push('/about')}
            >
              <Text style={styles.actionIcon}>ℹ️</Text>
              <Text style={[styles.actionTitle, { color: theme.colors.text }]}>About</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Sign Out */}
        <View style={[styles.section, { paddingHorizontal: theme.spacing[4] }]}>
          <Button
            title="Sign Out"
            onPress={handleLogout}
            variant="outline"
            loading={loading}
            style={[styles.signOutButton, { borderColor: theme.colors.error }]}
            textStyle={{ color: theme.colors.error }}
          />
        </View>

        {/* Bottom Padding */}
        <View style={{ height: theme.spacing[8] }} />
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
  profileCard: {
    padding: 24,
  },
  profileContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatar: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 2,
  },
  joinDate: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  streakBadgeContainer: {
    alignItems: 'center',
  },
  streakEmoji: {
    fontSize: 32,
    marginBottom: 4,
  },
  streakTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 2,
  },
  streakDays: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: (width - 48 - 12) / 2,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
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
  achievementsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  achievementProgress: {
    fontSize: 14,
    fontWeight: '500',
  },
  achievementsList: {
    marginBottom: 16,
  },
  achievementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  achievementIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  achievementInfo: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  achievementDescription: {
    fontSize: 12,
  },
  achievementCheck: {
    fontSize: 20,
    color: '#10B981',
  },
  viewAllButton: {
    marginTop: 8,
  },
  settingsCard: {
    padding: 0,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
  },
  settingArrow: {
    fontSize: 18,
    fontWeight: '300',
  },
  settingDivider: {
    height: 1,
    marginLeft: 52,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionItem: {
    width: (width - 48 - 12) / 2,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  signOutButton: {
    marginTop: 16,
  },
});

export default ProfileScreen;
