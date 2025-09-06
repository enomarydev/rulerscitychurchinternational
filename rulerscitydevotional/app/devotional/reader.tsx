import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Share,
  Dimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../providers/ThemeProvider';
import { useDevotionalStore, useAuthStore } from '../../store';
import { AnalyticsService } from '../../services/firebase';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const { width, height } = Dimensions.get('window');

const DevotionalReaderScreen = () => {
  const { theme, isDark } = useTheme();
  const { currentDevotional, favorites, toggleFavorite } = useDevotionalStore();
  const { user, updateUserStats } = useAuthStore();
  const [fontSize, setFontSize] = useState(16);
  const [readingProgress, setReadingProgress] = useState(0);
  const [readingTime, setReadingTime] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    if (!currentDevotional) {
      router.back();
      return;
    }

    AnalyticsService.logEvent('devotional_read_started', {
      devotional_id: currentDevotional.id,
      title: currentDevotional.title,
    });

    // Start reading timer
    const timer = setInterval(() => {
      setReadingTime(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [currentDevotional]);

  const handleBack = () => {
    if (readingTime > 30 && !isCompleted) {
      Alert.alert(
        'Continue Reading?',
        'You\'ve been reading for a while. Are you sure you want to go back?',
        [
          { text: 'Continue Reading', style: 'cancel' },
          { text: 'Go Back', onPress: () => router.back() },
        ]
      );
    } else {
      router.back();
    }
  };

  const handleToggleFavorite = async () => {
    if (!currentDevotional) return;
    
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    toggleFavorite(currentDevotional.id);
    
    AnalyticsService.logEvent('devotional_favorited', {
      devotional_id: currentDevotional.id,
      is_favorite: !favorites.includes(currentDevotional.id),
    });
  };

  const handleShare = async () => {
    if (!currentDevotional) return;

    try {
      await Share.share({
        message: `"${currentDevotional.verse}" - ${currentDevotional.verseReference}\n\nRead "${currentDevotional.title}" on Silent Moon app!`,
        title: currentDevotional.title,
      });

      AnalyticsService.logEvent('devotional_shared', {
        devotional_id: currentDevotional.id,
        title: currentDevotional.title,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleCompleteReading = () => {
    if (!currentDevotional || !user) return;

    setIsCompleted(true);
    
    // Update user stats
    const newStats = {
      ...user.stats,
      totalDaysRead: user.stats.totalDaysRead + 1,
      currentStreak: user.stats.currentStreak + 1,
      totalReadingTime: user.stats.totalReadingTime + Math.round(readingTime / 60),
      completedDevotionals: [...user.stats.completedDevotionals, currentDevotional.id],
    };
    
    updateUserStats(newStats);
    
    AnalyticsService.logEvent('devotional_completed', {
      devotional_id: currentDevotional.id,
      reading_time: readingTime,
      title: currentDevotional.title,
    });

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    Alert.alert(
      '🎉 Great Job!',
      'You\'ve completed today\'s devotional. Your reading streak continues!',
      [
        { text: 'Journal Reflection', onPress: () => router.push('/journal/new') },
        { text: 'Continue', style: 'cancel' },
      ]
    );
  };

  const adjustFontSize = (increase: boolean) => {
    const newSize = increase ? fontSize + 2 : fontSize - 2;
    if (newSize >= 12 && newSize <= 24) {
      setFontSize(newSize);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const formatReadingTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (!currentDevotional) {
    return null;
  }

  const isFavorite = favorites.includes(currentDevotional.id);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Text style={[styles.backText, { color: theme.colors.primary }]}>← Back</Text>
        </TouchableOpacity>
        
        <View style={styles.headerCenter}>
          <Text style={[styles.readingTime, { color: theme.colors.textSecondary }]}>
            {formatReadingTime(readingTime)}
          </Text>
        </View>
        
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => adjustFontSize(false)} style={styles.actionButton}>
            <Text style={[styles.actionText, { color: theme.colors.text }]}>A-</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => adjustFontSize(true)} style={styles.actionButton}>
            <Text style={[styles.actionText, { color: theme.colors.text }]}>A+</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        onScroll={(event) => {
          const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
          const progress = contentOffset.y / (contentSize.height - layoutMeasurement.height);
          setReadingProgress(Math.max(0, Math.min(1, progress)));
        }}
        scrollEventThrottle={16}
      >
        {/* Progress Bar */}
        <View style={[styles.progressContainer, { backgroundColor: theme.colors.border }]}>
          <LinearGradient
            colors={['#8B5CF6', '#7C3AED']}
            style={[styles.progressBar, { width: `${readingProgress * 100}%` }]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          />
        </View>

        <View style={[styles.articleContainer, { paddingHorizontal: theme.spacing[4] }]}>
          {/* Category & Metadata */}
          <View style={styles.metadata}>
            <View style={styles.categoryContainer}>
              <Text style={[styles.category, { color: theme.colors.primary }]}>
                {currentDevotional.category.toUpperCase()}
              </Text>
              <View style={[styles.difficultyBadge, { backgroundColor: theme.colors.surfaceSecondary }]}>
                <Text style={[styles.difficulty, { color: theme.colors.textSecondary }]}>
                  {currentDevotional.difficulty}
                </Text>
              </View>
            </View>
            
            <Text style={[styles.estimatedTime, { color: theme.colors.textSecondary }]}>
              {currentDevotional.estimatedReadTime} min read
            </Text>
          </View>

          {/* Title */}
          <Text style={[styles.title, { color: theme.colors.text, fontSize: fontSize + 8 }]}>
            {currentDevotional.title}
          </Text>

          {/* Author */}
          <Text style={[styles.author, { color: theme.colors.textSecondary }]}>
            by {currentDevotional.author}
          </Text>

          {/* Scripture Quote */}
          <Card variant="elevated" style={styles.scriptureCard}>
            <Text style={[styles.verse, { color: theme.colors.text, fontSize: fontSize + 2 }]}>
              "{currentDevotional.verse}"
            </Text>
            <Text style={[styles.reference, { color: theme.colors.primary }]}>
              — {currentDevotional.verseReference}
            </Text>
          </Card>

          {/* Main Content */}
          <View style={styles.contentSection}>
            <Text style={[styles.content, { color: theme.colors.text, fontSize, lineHeight: fontSize * 1.6 }]}>
              {currentDevotional.content}
            </Text>
          </View>

          {/* Tags */}
          <View style={styles.tagsContainer}>
            {currentDevotional.tags.map((tag) => (
              <View key={tag} style={[styles.tag, { backgroundColor: theme.colors.surfaceSecondary }]}>
                <Text style={[styles.tagText, { color: theme.colors.textSecondary }]}>
                  #{tag}
                </Text>
              </View>
            ))}
          </View>

          {/* Actions */}
          <View style={styles.actionsContainer}>
            <Button
              title={isCompleted ? "Completed ✓" : "Mark as Complete"}
              onPress={handleCompleteReading}
              variant="gradient"
              disabled={isCompleted}
              style={styles.completeButton}
            />
            
            <View style={styles.secondaryActions}>
              <TouchableOpacity 
                onPress={handleToggleFavorite}
                style={[styles.actionButtonSecondary, { backgroundColor: theme.colors.card }]}
              >
                <Text style={styles.actionIcon}>{isFavorite ? '❤️' : '🤍'}</Text>
                <Text style={[styles.actionLabel, { color: theme.colors.text }]}>
                  {isFavorite ? 'Favorited' : 'Favorite'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                onPress={handleShare}
                style={[styles.actionButtonSecondary, { backgroundColor: theme.colors.card }]}
              >
                <Text style={styles.actionIcon}>📤</Text>
                <Text style={[styles.actionLabel, { color: theme.colors.text }]}>Share</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Related Suggestions */}
          <Card variant="outline" style={styles.relatedCard}>
            <Text style={[styles.relatedTitle, { color: theme.colors.text }]}>
              Continue Your Journey
            </Text>
            <Text style={[styles.relatedDescription, { color: theme.colors.textSecondary }]}>
              Reflect on today's reading in your personal journal or explore more devotionals.
            </Text>
            <View style={styles.relatedActions}>
              <Button
                title="Write Reflection"
                onPress={() => router.push('/journal/new')}
                variant="outline"
                size="sm"
                style={styles.relatedButton}
              />
              <Button
                title="Explore More"
                onPress={() => router.push('/explore')}
                variant="outline"
                size="sm"
                style={styles.relatedButton}
              />
            </View>
          </Card>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 8,
  },
  backText: {
    fontSize: 16,
    fontWeight: '500',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  readingTime: {
    fontSize: 14,
    fontWeight: '500',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
    minWidth: 32,
    alignItems: 'center',
  },
  actionText: {
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  progressContainer: {
    height: 2,
    width: '100%',
  },
  progressBar: {
    height: '100%',
  },
  articleContainer: {
    paddingTop: 24,
  },
  metadata: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  category: {
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  difficulty: {
    fontSize: 10,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  estimatedTime: {
    fontSize: 12,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 8,
    lineHeight: 32,
  },
  author: {
    fontSize: 14,
    marginBottom: 24,
    fontStyle: 'italic',
  },
  scriptureCard: {
    marginBottom: 24,
    padding: 20,
  },
  verse: {
    fontStyle: 'italic',
    lineHeight: 24,
    marginBottom: 12,
  },
  reference: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right',
  },
  contentSection: {
    marginBottom: 24,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 32,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '500',
  },
  actionsContainer: {
    marginBottom: 32,
  },
  completeButton: {
    marginBottom: 16,
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButtonSecondary: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  relatedCard: {
    padding: 20,
    marginBottom: 24,
  },
  relatedTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  relatedDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  relatedActions: {
    flexDirection: 'row',
    gap: 12,
  },
  relatedButton: {
    flex: 1,
  },
});

export default DevotionalReaderScreen;
