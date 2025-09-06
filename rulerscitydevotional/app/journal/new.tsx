import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../providers/ThemeProvider';
import { useJournalStore, useDevotionalStore } from '../../store';
import { AnalyticsService } from '../../services/firebase';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const moods = [
  { id: 'grateful', emoji: '🙏', label: 'Grateful', color: '#10B981' },
  { id: 'hopeful', emoji: '🌟', label: 'Hopeful', color: '#F59E0B' },
  { id: 'peaceful', emoji: '🕊️', label: 'Peaceful', color: '#6366F1' },
  { id: 'struggling', emoji: '😔', label: 'Struggling', color: '#EF4444' },
  { id: 'joyful', emoji: '😊', label: 'Joyful', color: '#8B5CF6' },
];

const prompts = [
  "What am I grateful for today?",
  "How did I see God working in my life?",
  "What challenged me in today's devotional?",
  "How can I apply today's lesson?",
  "What prayers were answered today?",
  "What spiritual growth did I experience?",
  "How did I serve others today?",
  "What Bible verse spoke to me?",
];

const NewJournalEntryScreen = () => {
  const { theme, isDark } = useTheme();
  const { addEntry } = useJournalStore();
  const { currentDevotional } = useDevotionalStore();
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedMood, setSelectedMood] = useState<string>('grateful');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    AnalyticsService.logScreen('New_Journal_Entry');
  }, []);

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) {
      Alert.alert('Missing Information', 'Please fill in both title and content.');
      return;
    }

    setLoading(true);
    
    try {
      addEntry({
        title: title.trim(),
        content: content.trim(),
        mood: selectedMood as any,
        tags,
        devotionalId: currentDevotional?.id,
        userId: 'current-user-id', // In real app, get from auth
      });

      AnalyticsService.logEvent('journal_entry_created', {
        mood: selectedMood,
        has_devotional: !!currentDevotional,
        content_length: content.length,
        tag_count: tags.length,
      });

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      Alert.alert(
        'Entry Saved! ✨',
        'Your reflection has been saved to your journal.',
        [
          { text: 'Add Another', onPress: resetForm },
          { text: 'View Journal', onPress: () => router.replace('/(tabs)/journal') },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to save your entry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setSelectedMood('grateful');
    setTags([]);
    setTagInput('');
  };

  const handleAddTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (tag && !tags.includes(tag) && tags.length < 5) {
      setTags([...tags, tag]);
      setTagInput('');
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handlePromptSelect = (prompt: string) => {
    if (!content.trim()) {
      setContent(prompt + '\n\n');
    } else {
      setContent(content + '\n\n' + prompt + '\n\n');
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const wordCount = content.trim().split(/\s+/).filter(word => word.length > 0).length;
  const selectedMoodData = moods.find(m => m.id === selectedMood);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={[styles.headerButton, { color: theme.colors.textSecondary }]}>
            Cancel
          </Text>
        </TouchableOpacity>
        
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          New Entry
        </Text>
        
        <TouchableOpacity onPress={handleSave} disabled={loading}>
          <Text style={[styles.headerButton, { color: theme.colors.primary }]}>
            {loading ? 'Saving...' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={[styles.form, { paddingHorizontal: theme.spacing[4] }]}>
            
            {/* Current Devotional Context */}
            {currentDevotional && (
              <Card variant="elevated" style={styles.contextCard}>
                <Text style={[styles.contextLabel, { color: theme.colors.textSecondary }]}>
                  Reflecting on:
                </Text>
                <Text style={[styles.contextTitle, { color: theme.colors.text }]} numberOfLines={2}>
                  {currentDevotional.title}
                </Text>
                <Text style={[styles.contextVerse, { color: theme.colors.primary }]}>
                  {currentDevotional.verseReference}
                </Text>
              </Card>
            )}

            {/* Mood Selection */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                How are you feeling? *
              </Text>
              <View style={styles.moodGrid}>
                {moods.map((mood) => (
                  <TouchableOpacity
                    key={mood.id}
                    style={[
                      styles.moodOption,
                      {
                        backgroundColor: selectedMood === mood.id ? mood.color : theme.colors.card,
                        borderColor: selectedMood === mood.id ? mood.color : theme.colors.border,
                      },
                    ]}
                    onPress={() => {
                      setSelectedMood(mood.id);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                  >
                    <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                    <Text
                      style={[
                        styles.moodLabel,
                        {
                          color: selectedMood === mood.id ? '#ffffff' : theme.colors.text,
                        },
                      ]}
                    >
                      {mood.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Title Input */}
            <View style={styles.section}>
              <Input
                label="Title *"
                placeholder="Give your reflection a title..."
                value={title}
                onChangeText={setTitle}
                variant="filled"
                required
              />
            </View>

            {/* Writing Prompts */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Need inspiration? Try these prompts:
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.promptsContainer}>
                  {prompts.map((prompt, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[styles.promptCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
                      onPress={() => handlePromptSelect(prompt)}
                    >
                      <Text style={[styles.promptText, { color: theme.colors.text }]} numberOfLines={2}>
                        {prompt}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            {/* Content Input */}
            <View style={styles.section}>
              <View style={styles.contentHeader}>
                <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                  Your Reflection *
                </Text>
                <Text style={[styles.wordCount, { color: theme.colors.textSecondary }]}>
                  {wordCount} words
                </Text>
              </View>
              
              <View style={[styles.textAreaContainer, { backgroundColor: theme.colors.input, borderColor: theme.colors.inputBorder }]}>
                <TextInput
                  style={[styles.textArea, { color: theme.colors.text }]}
                  placeholder="Share your thoughts, prayers, and reflections..."
                  placeholderTextColor={theme.colors.inputPlaceholder}
                  value={content}
                  onChangeText={setContent}
                  multiline
                  numberOfLines={8}
                  textAlignVertical="top"
                />
              </View>
            </View>

            {/* Tags */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Tags (Optional)
              </Text>
              
              {/* Current Tags */}
              {tags.length > 0 && (
                <View style={styles.currentTags}>
                  {tags.map((tag) => (
                    <TouchableOpacity
                      key={tag}
                      style={[styles.tag, { backgroundColor: selectedMoodData?.color || theme.colors.primary }]}
                      onPress={() => handleRemoveTag(tag)}
                    >
                      <Text style={styles.tagText}>#{tag}</Text>
                      <Text style={styles.tagRemove}>×</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
              
              {/* Add Tag Input */}
              {tags.length < 5 && (
                <View style={styles.tagInputContainer}>
                  <Input
                    placeholder="Add a tag..."
                    value={tagInput}
                    onChangeText={setTagInput}
                    onSubmitEditing={handleAddTag}
                    returnKeyType="done"
                    variant="filled"
                    rightIcon={
                      tagInput.trim() && (
                        <TouchableOpacity onPress={handleAddTag}>
                          <Text style={[styles.addTagButton, { color: theme.colors.primary }]}>
                            Add
                          </Text>
                        </TouchableOpacity>
                      )
                    }
                  />
                </View>
              )}
              
              <Text style={[styles.tagHint, { color: theme.colors.textSecondary }]}>
                Add up to 5 tags to organize your entries (e.g., gratitude, prayer, growth)
              </Text>
            </View>

            {/* Save Button */}
            <View style={styles.saveSection}>
              <Button
                title="Save Entry"
                onPress={handleSave}
                variant="gradient"
                loading={loading}
                disabled={!title.trim() || !content.trim()}
                style={styles.saveButton}
              />
              
              <Text style={[styles.saveHint, { color: theme.colors.textSecondary }]}>
                Your entry will be saved privately to your journal
              </Text>
            </View>
          </View>

          {/* Bottom Padding */}
          <View style={{ height: theme.spacing[8] }} />
        </ScrollView>
      </KeyboardAvoidingView>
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
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerButton: {
    fontSize: 16,
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  form: {
    paddingTop: 20,
  },
  contextCard: {
    padding: 16,
    marginBottom: 24,
  },
  contextLabel: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  contextTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  contextVerse: {
    fontSize: 14,
    fontWeight: '500',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  moodOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    marginBottom: 8,
  },
  moodEmoji: {
    fontSize: 18,
    marginRight: 6,
  },
  moodLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  promptsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 4,
  },
  promptCard: {
    width: 200,
    padding: 12,
    marginRight: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  promptText: {
    fontSize: 14,
    lineHeight: 18,
  },
  contentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  wordCount: {
    fontSize: 12,
  },
  textAreaContainer: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    minHeight: 150,
  },
  textArea: {
    fontSize: 16,
    lineHeight: 24,
    textAlignVertical: 'top',
    minHeight: 120,
  },
  currentTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tagText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '500',
    marginRight: 4,
  },
  tagRemove: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  tagInputContainer: {
    marginBottom: 8,
  },
  addTagButton: {
    fontSize: 14,
    fontWeight: '600',
  },
  tagHint: {
    fontSize: 12,
    lineHeight: 16,
  },
  saveSection: {
    marginTop: 16,
  },
  saveButton: {
    marginBottom: 12,
  },
  saveHint: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
  },
});

export default NewJournalEntryScreen;
