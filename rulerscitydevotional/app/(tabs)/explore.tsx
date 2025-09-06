import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { useTheme } from '../../providers/ThemeProvider';
import { useDevotionalStore, Devotional } from '../../store';
import { AnalyticsService } from '../../services/firebase';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';

const { width } = Dimensions.get('window');

const categories = [
  { id: 'all', name: 'All', icon: '📚' },
  { id: 'Peace', name: 'Peace', icon: '🕊️' },
  { id: 'Faith', name: 'Faith', icon: '✝️' },
  { id: 'Gratitude', name: 'Gratitude', icon: '🙏' },
  { id: 'Hope', name: 'Hope', icon: '🌟' },
  { id: 'Love', name: 'Love', icon: '❤️' },
  { id: 'Wisdom', name: 'Wisdom', icon: '🧠' },
  { id: 'Strength', name: 'Strength', icon: '💪' },
];

const ExploreScreen = () => {
  const { theme, isDark } = useTheme();
  const {
    devotionals,
    searchQuery,
    selectedCategory,
    favorites,
    setSearchQuery,
    setSelectedCategory,
    toggleFavorite,
    setCurrentDevotional,
    markAsRead,
    getFilteredDevotionals,
  } = useDevotionalStore();

  const [sortBy, setSortBy] = useState<'date' | 'title' | 'readTime' | 'difficulty'>('date');
  const [filteredDevotionals, setFilteredDevotionals] = useState<Devotional[]>([]);

  useEffect(() => {
    AnalyticsService.logScreen('Explore');
  }, []);

  useEffect(() => {
    const filtered = getFilteredDevotionals();
    const sorted = sortDevotionals(filtered, sortBy);
    setFilteredDevotionals(sorted);
  }, [devotionals, searchQuery, selectedCategory, sortBy]);

  const sortDevotionals = (devotionals: Devotional[], sortType: string) => {
    const sorted = [...devotionals];
    switch (sortType) {
      case 'title':
        return sorted.sort((a, b) => a.title.localeCompare(b.title));
      case 'readTime':
        return sorted.sort((a, b) => a.estimatedReadTime - b.estimatedReadTime);
      case 'difficulty':
        const difficultyOrder = { beginner: 1, intermediate: 2, advanced: 3 };
        return sorted.sort((a, b) => difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty]);
      default:
        return sorted.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }
  };

  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategory(categoryId);
    AnalyticsService.logEvent('category_selected', {
      category: categoryId,
    });
  };

  const handleDevotionalPress = (devotional: Devotional) => {
    setCurrentDevotional(devotional);
    markAsRead(devotional.id);
    AnalyticsService.logEvent('devotional_opened_from_explore', {
      devotional_id: devotional.id,
      category: selectedCategory,
      search_query: searchQuery,
    });
    router.push('/devotional/reader');
  };

  const handleToggleFavorite = (devotionalId: string) => {
    toggleFavorite(devotionalId);
    AnalyticsService.logEvent('devotional_favorited_from_explore', {
      devotional_id: devotionalId,
    });
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return theme.colors.success;
      case 'intermediate':
        return theme.colors.warning;
      case 'advanced':
        return theme.colors.error;
      default:
        return theme.colors.textSecondary;
    }
  };

  const renderDevotionalCard = ({ item }: { item: Devotional }) => {
    const isFavorite = favorites.includes(item.id);
    
    return (
      <Card
        variant="elevated"
        style={styles.devotionalCard}
        onPress={() => handleDevotionalPress(item)}
      >
        <View style={styles.cardContent}>
          {/* Header */}
          <View style={styles.cardHeader}>
            <View style={styles.categoryBadge}>
              <Text style={[styles.categoryText, { color: theme.colors.primary }]}>
                {item.category}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => handleToggleFavorite(item.id)}
              style={styles.favoriteButton}
            >
              <Text style={styles.favoriteIcon}>
                {isFavorite ? '❤️' : '🤍'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Title */}
          <Text style={[styles.cardTitle, { color: theme.colors.text }]} numberOfLines={2}>
            {item.title}
          </Text>

          {/* Verse Preview */}
          <Text style={[styles.versePreview, { color: theme.colors.textSecondary }]} numberOfLines={2}>
            "{item.verse}"
          </Text>

          {/* Metadata */}
          <View style={styles.cardFooter}>
            <View style={styles.metadata}>
              <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(item.difficulty) }]}>
                <Text style={styles.difficultyText}>{item.difficulty}</Text>
              </View>
              <Text style={[styles.readTime, { color: theme.colors.textSecondary }]}>
                {item.estimatedReadTime} min
              </Text>
            </View>
            <Text style={[styles.author, { color: theme.colors.textSecondary }]}>
              {item.author}
            </Text>
          </View>
        </View>
      </Card>
    );
  };

  const renderCategoryItem = ({ item }: { item: typeof categories[0] }) => {
    const isSelected = selectedCategory === item.id;
    
    return (
      <TouchableOpacity
        style={[
          styles.categoryItem,
          {
            backgroundColor: isSelected ? theme.colors.primary : theme.colors.card,
            borderColor: theme.colors.border,
          },
        ]}
        onPress={() => handleCategorySelect(item.id)}
      >
        <Text style={styles.categoryIcon}>{item.icon}</Text>
        <Text
          style={[
            styles.categoryName,
            {
              color: isSelected ? '#ffffff' : theme.colors.text,
            },
          ]}
        >
          {item.name}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderSortOption = (option: { key: string; label: string }) => (
    <TouchableOpacity
      key={option.key}
      style={[
        styles.sortOption,
        {
          backgroundColor: sortBy === option.key ? theme.colors.primary : 'transparent',
          borderColor: theme.colors.border,
        },
      ]}
      onPress={() => setSortBy(option.key as any)}
    >
      <Text
        style={[
          styles.sortOptionText,
          {
            color: sortBy === option.key ? '#ffffff' : theme.colors.text,
          },
        ]}
      >
        {option.label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      
      {/* Header */}
      <View style={[styles.header, { paddingHorizontal: theme.spacing[4] }]}>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          Explore Devotionals
        </Text>
        <Text style={[styles.headerSubtitle, { color: theme.colors.textSecondary }]}>
          Discover spiritual insights and grow in faith
        </Text>
      </View>

      {/* Search */}
      <View style={[styles.searchSection, { paddingHorizontal: theme.spacing[4] }]}>
        <Input
          placeholder="Search devotionals, verses, or topics..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          leftIcon={<Text style={styles.searchIcon}>🔍</Text>}
          variant="filled"
        />
      </View>

      {/* Categories */}
      <View style={styles.categoriesSection}>
        <FlatList
          data={categories}
          renderItem={renderCategoryItem}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesList}
        />
      </View>

      {/* Sort Options */}
      <View style={[styles.sortSection, { paddingHorizontal: theme.spacing[4] }]}>
        <Text style={[styles.sortLabel, { color: theme.colors.textSecondary }]}>
          Sort by:
        </Text>
        <View style={styles.sortOptions}>
          {[
            { key: 'date', label: 'Latest' },
            { key: 'title', label: 'Title' },
            { key: 'readTime', label: 'Read Time' },
            { key: 'difficulty', label: 'Difficulty' },
          ].map(renderSortOption)}
        </View>
      </View>

      {/* Results */}
      <View style={[styles.resultsSection, { paddingHorizontal: theme.spacing[4] }]}>
        <Text style={[styles.resultsCount, { color: theme.colors.textSecondary }]}>
          {filteredDevotionals.length} devotional{filteredDevotionals.length !== 1 ? 's' : ''} found
        </Text>
      </View>

      {/* Devotionals List */}
      <FlatList
        data={filteredDevotionals}
        renderItem={renderDevotionalCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.devotionalsList, { paddingHorizontal: theme.spacing[4] }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📚</Text>
            <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
              No devotionals found
            </Text>
            <Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>
              Try adjusting your search or category filters
            </Text>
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
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
  },
  searchSection: {
    paddingVertical: 16,
  },
  searchIcon: {
    fontSize: 20,
  },
  categoriesSection: {
    marginBottom: 16,
  },
  categoriesList: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '500',
  },
  sortSection: {
    marginBottom: 16,
  },
  sortLabel: {
    fontSize: 14,
    marginBottom: 8,
  },
  sortOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sortOption: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  sortOptionText: {
    fontSize: 12,
    fontWeight: '500',
  },
  resultsSection: {
    marginBottom: 8,
  },
  resultsCount: {
    fontSize: 12,
  },
  devotionalsList: {
    paddingBottom: 100,
  },
  devotionalCard: {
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
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
  },
  categoryText: {
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  favoriteButton: {
    padding: 4,
  },
  favoriteIcon: {
    fontSize: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    lineHeight: 24,
  },
  versePreview: {
    fontSize: 14,
    fontStyle: 'italic',
    lineHeight: 20,
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metadata: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  difficultyBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  difficultyText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#ffffff',
    textTransform: 'uppercase',
  },
  readTime: {
    fontSize: 12,
  },
  author: {
    fontSize: 12,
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
  },
});

export default ExploreScreen;
