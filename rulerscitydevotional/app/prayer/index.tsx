import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../providers/ThemeProvider';
import { usePrayerStore, PrayerRequest } from '../../store';
import { AnalyticsService } from '../../services/firebase';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const categories = [
  { id: 'all', name: 'All', icon: '🙏', color: '#8B5CF6' },
  { id: 'personal', name: 'Personal', icon: '👤', color: '#10B981' },
  { id: 'family', name: 'Family', icon: '👨‍👩‍👧‍👦', color: '#F59E0B' },
  { id: 'health', name: 'Health', icon: '💚', color: '#EF4444' },
  { id: 'work', name: 'Work', icon: '💼', color: '#6366F1' },
  { id: 'community', name: 'Community', icon: '🏘️', color: '#8B5CF6' },
  { id: 'world', name: 'World', icon: '🌍', color: '#059669' },
];

const PrayerScreen = () => {
  const { theme, isDark } = useTheme();
  const {
    prayerRequests,
    myPrayers,
    addPrayerRequest,
    updatePrayerRequest,
    deletePrayerRequest,
    prayForRequest,
  } = usePrayerStore();

  const [activeTab, setActiveTab] = useState<'my' | 'community'>('my');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPrayer, setNewPrayer] = useState({
    title: '',
    description: '',
    category: 'personal' as const,
    isPrivate: false,
  });

  useEffect(() => {
    AnalyticsService.logScreen('Prayer');
  }, []);

  const handleAddPrayer = () => {
    if (!newPrayer.title.trim()) {
      Alert.alert('Error', 'Please enter a prayer title');
      return;
    }

    addPrayerRequest({
      ...newPrayer,
      userId: 'current-user-id', // In real app, get from auth
      isAnswered: false,
    });

    AnalyticsService.logEvent('prayer_added', {
      category: newPrayer.category,
      is_private: newPrayer.isPrivate,
    });

    setShowAddModal(false);
    setNewPrayer({
      title: '',
      description: '',
      category: 'personal',
      isPrivate: false,
    });

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handlePrayForRequest = (prayer: PrayerRequest) => {
    prayForRequest(prayer.id);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    AnalyticsService.logEvent('prayer_prayed_for', {
      prayer_id: prayer.id,
      category: prayer.category,
    });
  };

  const handleMarkAnswered = (prayer: PrayerRequest) => {
    Alert.alert(
      'Prayer Answered! 🎉',
      'Has God answered this prayer request?',
      [
        { text: 'Not Yet', style: 'cancel' },
        {
          text: 'Yes, Praise God!',
          onPress: () => {
            updatePrayerRequest(prayer.id, {
              isAnswered: true,
              answeredAt: new Date(),
            });
            
            AnalyticsService.logEvent('prayer_answered', {
              prayer_id: prayer.id,
              category: prayer.category,
              days_to_answer: Math.floor(
                (new Date().getTime() - new Date(prayer.createdAt).getTime()) / (1000 * 60 * 60 * 24)
              ),
            });

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const handleDeletePrayer = (prayer: PrayerRequest) => {
    Alert.alert(
      'Delete Prayer',
      'Are you sure you want to delete this prayer request?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deletePrayerRequest(prayer.id);
            AnalyticsService.logEvent('prayer_deleted', {
              prayer_id: prayer.id,
            });
          },
        },
      ]
    );
  };

  const getFilteredPrayers = () => {
    const prayers = activeTab === 'my' ? myPrayers : prayerRequests;
    if (selectedCategory === 'all') return prayers;
    return prayers.filter(prayer => prayer.category === selectedCategory);
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - new Date(date).getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    const diffInWeeks = Math.floor(diffInDays / 7);
    return `${diffInWeeks}w ago`;
  };

  const renderPrayerCard = ({ item }: { item: PrayerRequest }) => {
    const category = categories.find(c => c.id === item.category);
    const isMyPrayer = activeTab === 'my';

    return (
      <Card variant="elevated" style={styles.prayerCard}>
        <View style={styles.cardContent}>
          {/* Header */}
          <View style={styles.cardHeader}>
            <View style={styles.categoryContainer}>
              <Text style={styles.categoryIcon}>{category?.icon}</Text>
              <Text style={[styles.categoryName, { color: theme.colors.textSecondary }]}>
                {category?.name}
              </Text>
              {item.isPrivate && (
                <Text style={styles.privateIcon}>🔒</Text>
              )}
            </View>
            <Text style={[styles.timeAgo, { color: theme.colors.textSecondary }]}>
              {formatTimeAgo(item.createdAt)}
            </Text>
          </View>

          {/* Content */}
          <Text style={[styles.prayerTitle, { color: theme.colors.text }]}>
            {item.title}
          </Text>
          
          {item.description && (
            <Text style={[styles.prayerDescription, { color: theme.colors.textSecondary }]} numberOfLines={3}>
              {item.description}
            </Text>
          )}

          {/* Status */}
          {item.isAnswered && (
            <View style={[styles.answeredBadge, { backgroundColor: theme.colors.success }]}>
              <Text style={styles.answeredText}>🎉 Answered</Text>
              {item.answeredAt && (
                <Text style={styles.answeredDate}>
                  {formatTimeAgo(item.answeredAt)}
                </Text>
              )}
            </View>
          )}

          {/* Actions */}
          <View style={styles.cardActions}>
            {!isMyPrayer && !item.isAnswered && (
              <Button
                title={`Pray (${item.prayerCount})`}
                onPress={() => handlePrayForRequest(item)}
                variant="outline"
                size="sm"
                style={styles.actionButton}
              />
            )}
            
            {isMyPrayer && !item.isAnswered && (
              <Button
                title="Mark Answered"
                onPress={() => handleMarkAnswered(item)}
                variant="outline"
                size="sm"
                style={styles.actionButton}
              />
            )}
            
            {isMyPrayer && (
              <TouchableOpacity
                onPress={() => handleDeletePrayer(item)}
                style={styles.deleteButton}
              >
                <Text style={styles.deleteIcon}>🗑️</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Card>
    );
  };

  const renderCategoryFilter = ({ item }: { item: typeof categories[0] }) => {
    const isSelected = selectedCategory === item.id;
    
    return (
      <TouchableOpacity
        style={[
          styles.categoryFilter,
          {
            backgroundColor: isSelected ? theme.colors.primary : theme.colors.card,
            borderColor: theme.colors.border,
          },
        ]}
        onPress={() => setSelectedCategory(item.id)}
      >
        <Text style={styles.categoryFilterIcon}>{item.icon}</Text>
        <Text
          style={[
            styles.categoryFilterText,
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

  const filteredPrayers = getFilteredPrayers();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      
      {/* Header */}
      <View style={[styles.header, { paddingHorizontal: theme.spacing[4] }]}>
        <View style={styles.headerContent}>
          <View>
            <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
              Prayer Center
            </Text>
            <Text style={[styles.headerSubtitle, { color: theme.colors.textSecondary }]}>
              Share requests and pray together
            </Text>
          </View>
          <Button
            title="+ New Prayer"
            onPress={() => setShowAddModal(true)}
            variant="gradient"
            size="sm"
          />
        </View>
      </View>

      {/* Tabs */}
      <View style={[styles.tabsContainer, { paddingHorizontal: theme.spacing[4] }]}>
        <TouchableOpacity
          style={[
            styles.tab,
            {
              backgroundColor: activeTab === 'my' ? theme.colors.primary : 'transparent',
              borderColor: theme.colors.border,
            },
          ]}
          onPress={() => setActiveTab('my')}
        >
          <Text
            style={[
              styles.tabText,
              {
                color: activeTab === 'my' ? '#ffffff' : theme.colors.text,
              },
            ]}
          >
            My Prayers ({myPrayers.length})
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.tab,
            {
              backgroundColor: activeTab === 'community' ? theme.colors.primary : 'transparent',
              borderColor: theme.colors.border,
            },
          ]}
          onPress={() => setActiveTab('community')}
        >
          <Text
            style={[
              styles.tabText,
              {
                color: activeTab === 'community' ? '#ffffff' : theme.colors.text,
              },
            ]}
          >
            Community ({prayerRequests.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Category Filters */}
      <View style={styles.filtersContainer}>
        <FlatList
          data={categories}
          renderItem={renderCategoryFilter}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersList}
        />
      </View>

      {/* Prayer List */}
      <FlatList
        data={filteredPrayers}
        renderItem={renderPrayerCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.prayersList, { paddingHorizontal: theme.spacing[4] }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🙏</Text>
            <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
              {activeTab === 'my' ? 'No prayers yet' : 'No community prayers'}
            </Text>
            <Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>
              {activeTab === 'my' 
                ? 'Add your first prayer request to get started'
                : 'Check back later for community prayer requests'
              }
            </Text>
          </View>
        }
      />

      {/* Add Prayer Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: theme.colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: theme.colors.border }]}>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <Text style={[styles.modalCancel, { color: theme.colors.textSecondary }]}>
                Cancel
              </Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
              New Prayer Request
            </Text>
            <TouchableOpacity onPress={handleAddPrayer}>
              <Text style={[styles.modalSave, { color: theme.colors.primary }]}>
                Save
              </Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.modalContent, { paddingHorizontal: theme.spacing[4] }]}>
            <Input
              label="Prayer Title"
              placeholder="What would you like us to pray for?"
              value={newPrayer.title}
              onChangeText={(title) => setNewPrayer(prev => ({ ...prev, title }))}
              required
            />

            <Input
              label="Description (Optional)"
              placeholder="Add more details about your prayer request..."
              value={newPrayer.description}
              onChangeText={(description) => setNewPrayer(prev => ({ ...prev, description }))}
              multiline
              numberOfLines={4}
            />

            <Text style={[styles.inputLabel, { color: theme.colors.text }]}>
              Category
            </Text>
            <FlatList
              data={categories.filter(c => c.id !== 'all')}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.categoryOption,
                    {
                      backgroundColor: newPrayer.category === item.id ? theme.colors.primary : theme.colors.card,
                      borderColor: theme.colors.border,
                    },
                  ]}
                  onPress={() => setNewPrayer(prev => ({ ...prev, category: item.id as any }))}
                >
                  <Text style={styles.categoryOptionIcon}>{item.icon}</Text>
                  <Text
                    style={[
                      styles.categoryOptionText,
                      {
                        color: newPrayer.category === item.id ? '#ffffff' : theme.colors.text,
                      },
                    ]}
                  >
                    {item.name}
                  </Text>
                </TouchableOpacity>
              )}
              numColumns={2}
              columnWrapperStyle={styles.categoryRow}
            />

            <TouchableOpacity
              style={[styles.privacyOption, { borderColor: theme.colors.border }]}
              onPress={() => setNewPrayer(prev => ({ ...prev, isPrivate: !prev.isPrivate }))}
            >
              <View style={styles.privacyContent}>
                <Text style={styles.privacyIcon}>🔒</Text>
                <View style={styles.privacyText}>
                  <Text style={[styles.privacyTitle, { color: theme.colors.text }]}>
                    Private Prayer
                  </Text>
                  <Text style={[styles.privacyDescription, { color: theme.colors.textSecondary }]}>
                    Only visible to you
                  </Text>
                </View>
              </View>
              <View
                style={[
                  styles.checkbox,
                  {
                    backgroundColor: newPrayer.isPrivate ? theme.colors.primary : 'transparent',
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                {newPrayer.isPrivate && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
              </View>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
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
  tabsContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  filtersContainer: {
    marginBottom: 16,
  },
  filtersList: {
    paddingHorizontal: 16,
  },
  categoryFilter: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 16,
    borderWidth: 1,
  },
  categoryFilterIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  categoryFilterText: {
    fontSize: 14,
    fontWeight: '500',
  },
  prayersList: {
    paddingBottom: 100,
  },
  prayerCard: {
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
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryIcon: {
    fontSize: 16,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  privateIcon: {
    fontSize: 12,
  },
  timeAgo: {
    fontSize: 12,
  },
  prayerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  prayerDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  answeredBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 12,
    alignSelf: 'flex-start',
  },
  answeredText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  answeredDate: {
    color: '#ffffff',
    fontSize: 10,
    opacity: 0.9,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionButton: {
    flex: 1,
    marginRight: 8,
  },
  deleteButton: {
    padding: 8,
  },
  deleteIcon: {
    fontSize: 20,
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
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  modalCancel: {
    fontSize: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalSave: {
    fontSize: 16,
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    paddingTop: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  categoryRow: {
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  categoryOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginHorizontal: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  categoryOptionIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  categoryOptionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  privacyOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginTop: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  privacyContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  privacyIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  privacyText: {
    flex: 1,
  },
  privacyTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  privacyDescription: {
    fontSize: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default PrayerScreen;
