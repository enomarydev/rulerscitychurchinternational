import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { useTheme } from '../../providers/ThemeProvider';
import { useJournalStore, JournalEntry } from '../../store';
import { AnalyticsService } from '../../services/firebase';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const moods = {
  grateful: { emoji: '🙏', label: 'Grateful', color: '#10B981' },
  hopeful: { emoji: '🌟', label: 'Hopeful', color: '#F59E0B' },
  peaceful: { emoji: '🕊️', label: 'Peaceful', color: '#6366F1' },
  struggling: { emoji: '😔', label: 'Struggling', color: '#EF4444' },
  joyful: { emoji: '😊', label: 'Joyful', color: '#8B5CF6' },
};

const JournalScreen = () => {
  const { theme, isDark } = useTheme();
  const { entries, deleteEntry } = useJournalStore();
  const [selectedMood, setSelectedMood] = useState<string | null>(null);

  useEffect(() => {
    AnalyticsService.logScreen('Journal');
  }, []);

  const handleDeleteEntry = (entry: JournalEntry) => {
    Alert.alert(
      'Delete Entry',
      'Are you sure you want to delete this journal entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteEntry(entry.id);
            AnalyticsService.logEvent('journal_entry_deleted', {
              entry_id: entry.id,
            });
          },
        },
      ]
    );
  };

  const getFilteredEntries = () => {
    if (!selectedMood) return entries;
    return entries.filter(entry => entry.mood === selectedMood);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const renderMoodFilter = (mood: string) => {
    const moodData = moods[mood as keyof typeof moods];
    const isSelected = selectedMood === mood;
    
    return (
      <TouchableOpacity
        key={mood}
        style={[
          styles.moodFilter,
          {
            backgroundColor: isSelected ? moodData.color : theme.colors.card,
            borderColor: theme.colors.border,
          },
        ]}
        onPress={() => setSelectedMood(isSelected ? null : mood)}
      >
        <Text style={styles.moodEmoji}>{moodData.emoji}</Text>
        <Text
          style={[
            styles.moodLabel,
            {
              color: isSelected ? '#ffffff' : theme.colors.text,
            },
          ]}
        >
          {moodData.label}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderJournalEntry = ({ item }: { item: JournalEntry }) => {
    const moodData = moods[item.mood];
    
    return (
      <Card
        variant="elevated"
        style={styles.entryCard}
        onPress={() => router.push(`/journal/entry/${item.id}`)}
      >
        <View style={styles.cardContent}>
          {/* Header */}
          <View style={styles.cardHeader}>
            <View style={styles.moodContainer}>
              <Text style={styles.cardMoodEmoji}>{moodData.emoji}</Text>
              <Text style={[styles.cardMoodLabel, { color: moodData.color }]}>
                {moodData.label}
              </Text>
            </View>
            <View style={styles.cardActions}>
              <Text style={[styles.cardDate, { color: theme.colors.textSecondary }]}>
                {formatDate(item.createdAt)}
              </Text>
              <TouchableOpacity
                onPress={() => handleDeleteEntry(item)}
                style={styles.deleteButton}
              >
                <Text style={styles.deleteIcon}>🗑️</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Title */}
          <Text style={[styles.entryTitle, { color: theme.colors.text }]} numberOfLines={2}>
            {item.title}
          </Text>

          {/* Content Preview */}
          <Text style={[styles.entryPreview, { color: theme.colors.textSecondary }]} numberOfLines={3}>
            {item.content}
          </Text>

          {/* Tags */}
          {item.tags.length > 0 && (
            <View style={styles.tagsContainer}>
              {item.tags.slice(0, 3).map((tag) => (
                <View key={tag} style={[styles.tag, { backgroundColor: theme.colors.surfaceSecondary }]}>
                  <Text style={[styles.tagText, { color: theme.colors.textSecondary }]}>
                    #{tag}
                  </Text>
                </View>
              ))}
              {item.tags.length > 3 && (
                <Text style={[styles.moreTagsText, { color: theme.colors.textSecondary }]}>
                  +{item.tags.length - 3} more
                </Text>
              )}
            </View>
          )}
        </View>
      </Card>
    );
  };

  const filteredEntries = getFilteredEntries();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      
      {/* Header */}
      <View style={[styles.header, { paddingHorizontal: theme.spacing[4] }]}>
        <View style={styles.headerContent}>
          <View>
            <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
              Prayer Journal
            </Text>
            <Text style={[styles.headerSubtitle, { color: theme.colors.textSecondary }]}>
              Record your spiritual journey
            </Text>
          </View>
          <Button
            title="+ New Entry"
            onPress={() => router.push('/journal/new')}
            variant="gradient"
            size="sm"
          />
        </View>
      </View>

      {/* Mood Filters */}
      <View style={styles.filtersContainer}>
        <Text style={[styles.filtersLabel, { color: theme.colors.text }]}>
          Filter by mood:
        </Text>
        <View style={styles.moodFilters}>
          {Object.keys(moods).map(renderMoodFilter)}
        </View>
      </View>

      {/* Stats */}
      <View style={[styles.statsContainer, { paddingHorizontal: theme.spacing[4] }]}>
        <Card variant="elevated" style={styles.statsCard}>
          <View style={styles.statsContent}>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: theme.colors.primary }]}>
                {entries.length}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Total Entries
              </Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: theme.colors.primary }]}>
                {entries.filter(e => {
                  const entryDate = new Date(e.createdAt);
                  const today = new Date();
                  return entryDate.toDateString() === today.toDateString();
                }).length}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Today
              </Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: theme.colors.primary }]}>
                {new Set(entries.map(e => new Date(e.createdAt).toDateString())).size}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Days Active
              </Text>
            </View>
          </View>
        </Card>
      </View>

      {/* Entries List */}
      <FlatList
        data={filteredEntries}
        renderItem={renderJournalEntry}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.entriesList, { paddingHorizontal: theme.spacing[4] }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📝</Text>
            <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
              No journal entries yet
            </Text>
            <Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>
              Start writing your spiritual journey today
            </Text>
            <Button
              title="Write First Entry"
              onPress={() => router.push('/journal/new')}
              variant="gradient"
              style={styles.emptyButton}
            />
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 16,
    paddingBottom: 16,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
  },
  filtersContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  filtersLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  moodFilters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  moodFilter: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  moodEmoji: {
    fontSize: 16,
    marginRight: 6,
  },
  moodLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  statsContainer: {
    marginBottom: 16,
  },
  statsCard: {
    padding: 16,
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
  entriesList: {
    paddingBottom: 100,
  },
  entryCard: {
    marginBottom: 16,
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  moodContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardMoodEmoji: {
    fontSize: 20,
    marginRight: 8,
  },
  cardMoodLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardDate: {
    fontSize: 12,
  },
  deleteButton: {
    padding: 4,
  },
  deleteIcon: {
    fontSize: 16,
  },
  entryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  entryPreview: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '500',
  },
  moreTagsText: {
    fontSize: 10,
    fontStyle: 'italic',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  emptyButton: {
    minWidth: 200,
  },
});

export default JournalScreen;
