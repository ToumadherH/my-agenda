import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Edit3, Clock, ChevronRight, Quote, Trash2 } from 'lucide-react-native';
import Colors from '../../constants/Colors';
import Typography from '../../constants/Typography';
import Layout from '../../constants/Layout';
import Header from '../../components/Header';
import MoodPills, { MOODS } from '../../components/MoodPills';
import ModalSheet from '../../components/ModalSheet';
import { useData } from '../../contexts/DataContext';
import { JournalEntry, JournalMood } from '../../types/journal';

export default function JournalScreen() {
  const {
    journalEntries,
    selectedDate,
    addJournalEntry,
    editJournalEntry,
    removeJournalEntry,
  } = useData();

  // Mood filter
  const [selectedFilterMood, setSelectedFilterMood] = useState<string>('All');

  // Modal Sheet states
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [entryTitle, setEntryTitle] = useState('');
  const [entryContent, setEntryContent] = useState('');
  const [entryMood, setEntryMood] = useState<JournalMood>('Calm');

  // Filter entries
  const filteredEntries = journalEntries.filter((entry) => {
    if (selectedFilterMood === 'All') return true;
    return entry.mood.toLowerCase() === selectedFilterMood.toLowerCase();
  });

  // Calculate statistics
  const totalEntriesCount = journalEntries.length;
  // Calculate dominant mood
  const moodCounts: Record<string, number> = {};
  journalEntries.forEach((e) => {
    moodCounts[e.mood] = (moodCounts[e.mood] || 0) + 1;
  });
  let dominantMood: JournalMood = 'Calm';
  let maxCount = 0;
  Object.entries(moodCounts).forEach(([mood, count]) => {
    if (count > maxCount) {
      maxCount = count;
      dominantMood = mood as JournalMood;
    }
  });

  // Modal open handlers
  const handleOpenNewEntry = () => {
    setEditingEntry(null);
    setEntryTitle('');
    setEntryContent('');
    setEntryMood('Calm');
    setModalVisible(true);
  };

  const handleOpenEditEntry = (entry: JournalEntry) => {
    setEditingEntry(entry);
    setEntryTitle(entry.title);
    setEntryContent(entry.content);
    setEntryMood(entry.mood);
    setModalVisible(true);
  };

  const handleDeleteEntry = (entry: JournalEntry) => {
    Alert.alert(
      'Delete Reflection',
      `Are you sure you want to delete "${entry.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => removeJournalEntry(entry.id),
        },
      ]
    );
  };

  const handleSaveEntry = async () => {
    if (!entryContent.trim()) {
      Alert.alert('Required', 'Please write a few thoughts before saving.');
      return;
    }

    if (editingEntry) {
      await editJournalEntry(editingEntry.id, {
        title: entryTitle.trim() || 'Untitled Reflection',
        content: entryContent.trim(),
        mood: entryMood,
      });
    } else {
      await addJournalEntry({
        title: entryTitle.trim() || 'Untitled Reflection',
        content: entryContent.trim(),
        mood: entryMood,
        date: selectedDate,
      });
    }
    setModalVisible(false);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Title Bar & New Entry Action */}
        <View style={styles.titleSection}>
          <View>
            <Text style={styles.tagSubtitle}>REFLECTIONS & THOUGHTS</Text>
            <Text style={Typography.headlineMd}>My Journal</Text>
          </View>

          <TouchableOpacity
            style={styles.newEntryBtn}
            onPress={handleOpenNewEntry}
            activeOpacity={0.88}
          >
            <Edit3 size={16} color={Colors.onPrimaryContainer} />
            <Text style={styles.newEntryBtnText}>+ New Entry</Text>
          </TouchableOpacity>
        </View>

        {/* 3-Column Stats Grid */}
        <View style={styles.statsGrid}>
          {/* Card 1: Total */}
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>TOTAL</Text>
            <View style={styles.statValueRow}>
              <Text style={Typography.headlineLg}>{totalEntriesCount}</Text>
              <Text style={styles.statUnit}>entries</Text>
            </View>
          </View>

          {/* Card 2: Streak */}
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>STREAK</Text>
            <View style={styles.statValueRow}>
              <Text style={[Typography.headlineLg, { color: Colors.primary }]}>
                6
              </Text>
              <Text style={styles.statUnit}>days</Text>
            </View>
          </View>

          {/* Card 3: Dominant Mood */}
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>DOMINANT</Text>
            <View style={styles.dominantPill}>
              <Text style={styles.dominantText}>{dominantMood}</Text>
            </View>
          </View>
        </View>

        {/* Horizontal Mood Filter Bar (Strict text tags, no emojis) */}
        <MoodPills
          selectedMood={selectedFilterMood}
          onSelectMood={setSelectedFilterMood}
          includeAll={true}
        />

        {/* Journal Entries List (Reverse Chronological) */}
        <View style={styles.entriesList}>
          {filteredEntries.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                No journal reflections for this mood filter
              </Text>
            </View>
          ) : (
            filteredEntries.map((entry) => {
              const formattedDate = new Date(entry.createdAt).toLocaleDateString(
                'en-US',
                {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                }
              );

              return (
                <View key={entry.id} style={styles.entryCard}>
                  {/* Top card metadata */}
                  <View style={styles.cardHeader}>
                    <View style={styles.cardMetaLeft}>
                      <Text style={styles.entryTimestamp}>
                        {formattedDate}
                      </Text>
                      <Text style={styles.entryTitle} numberOfLines={1}>
                        {entry.title}
                      </Text>
                    </View>
                    <View style={styles.moodBadge}>
                      <Text style={styles.moodBadgeText}>{entry.mood}</Text>
                    </View>
                  </View>

                  {/* Body preview */}
                  <Text style={styles.entryContent} numberOfLines={3}>
                    {entry.content}
                  </Text>

                  {/* Card footer */}
                  <View style={styles.cardFooter}>
                    <View style={styles.readTimeRow}>
                      <Clock size={13} color={Colors.outline} />
                      <Text style={styles.readTimeText}>{entry.readTime}</Text>
                    </View>

                    <View style={styles.cardActions}>
                      <TouchableOpacity
                        style={styles.deleteMiniBtn}
                        onPress={() => handleDeleteEntry(entry)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Trash2 size={14} color={Colors.outline} />
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.readMoreBtn}
                        onPress={() => handleOpenEditEntry(entry)}
                      >
                        <Text style={styles.readMoreText}>Edit / Read</Text>
                        <ChevronRight size={15} color={Colors.primary} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            })
          )}

          {/* Daily Mindful Inspiration Card */}
          <View style={styles.inspirationCard}>
            <View style={styles.quoteHeaderRow}>
              <Quote size={16} color={Colors.primary} />
              <Text style={styles.promptLabel}>DAILY PROMPT</Text>
            </View>
            <Text style={styles.quoteBody}>
              “Clarity comes from what you eliminate, not what you accumulate.”
            </Text>
            <Text style={styles.quoteAuthor}>
              Architecture of Thought · Vol. 04
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Slide-Up Reflection Drawer / Modal Sheet */}
      <ModalSheet
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={editingEntry ? 'Edit Reflection' : 'Record Reflection'}
        categoryTag="NEW LOG"
      >
        <View style={styles.modalForm}>
          {/* Mood Selector Pills in Drawer */}
          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>HOW ARE YOU FEELING RIGHT NOW?</Text>
            <View style={styles.drawerMoodPillsRow}>
              {(['Calm', 'Happy', 'Grateful', 'Excited', 'Tired', 'Sad'] as JournalMood[]).map(
                (m) => (
                  <TouchableOpacity
                    key={m}
                    style={[
                      styles.drawerMoodPill,
                      entryMood === m && styles.drawerMoodPillActive,
                    ]}
                    onPress={() => setEntryMood(m)}
                  >
                    <Text
                      style={[
                        Typography.labelMd,
                        styles.drawerMoodText,
                        entryMood === m && styles.drawerMoodTextActive,
                      ]}
                    >
                      {m}
                    </Text>
                  </TouchableOpacity>
                )
              )}
            </View>
          </View>

          {/* Title */}
          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>ENTRY TITLE</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="E.g. Morning quietude, Midday spark..."
              placeholderTextColor={Colors.outline}
              value={entryTitle}
              onChangeText={setEntryTitle}
            />
          </View>

          {/* Thought Flow Text Area */}
          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>THOUGHT FLOW</Text>
            <TextInput
              style={styles.modalTextArea}
              placeholder="Unfiltered observations, gratitudes, or quiet takeaways..."
              placeholderTextColor={Colors.outline}
              value={entryContent}
              onChangeText={setEntryContent}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
          </View>

          {/* Action Button */}
          <TouchableOpacity
            style={styles.saveEntryBtn}
            onPress={handleSaveEntry}
            activeOpacity={0.88}
          >
            <Text style={styles.saveEntryBtnText}>
              {editingEntry ? 'Update Journal Entry' : 'Save Journal Entry'}
            </Text>
          </TouchableOpacity>
        </View>
      </ModalSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  scrollContent: {
    paddingBottom: Layout.Spacing.xl,
  },
  titleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Layout.Spacing.margin,
    paddingTop: Layout.Spacing.sm,
    paddingBottom: Layout.Spacing.md,
  },
  tagSubtitle: {
    ...Typography.labelCaps,
    color: Colors.outline,
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  newEntryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 40,
    paddingHorizontal: 14,
    borderRadius: Layout.BorderRadius.lg,
    backgroundColor: Colors.primaryContainer,
    ...Layout.Shadows.subtle,
  },
  newEntryBtnText: {
    ...Typography.labelLg,
    color: Colors.onPrimaryContainer,
    fontWeight: '700',
  },
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: Layout.Spacing.margin,
    gap: Layout.Spacing.sm,
    marginBottom: Layout.Spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Layout.BorderRadius.lg,
    padding: Layout.Spacing.md,
    justifyContent: 'space-between',
    minHeight: 76,
    ...Layout.Shadows.subtle,
  },
  statLabel: {
    ...Typography.labelCaps,
    color: Colors.outline,
    letterSpacing: 1,
  },
  statValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginTop: 4,
  },
  statUnit: {
    ...Typography.bodySm,
    color: Colors.outline,
  },
  dominantPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Layout.BorderRadius.full,
    backgroundColor: Colors.surfaceContainer,
    marginTop: 4,
  },
  dominantText: {
    ...Typography.labelCaps,
    color: Colors.onSecondaryContainer,
  },
  entriesList: {
    paddingHorizontal: Layout.Spacing.margin,
    gap: Layout.Spacing.md,
  },
  emptyCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Layout.BorderRadius.lg,
    padding: Layout.Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
  },
  emptyText: {
    ...Typography.bodySm,
    color: Colors.outline,
    textAlign: 'center',
  },
  entryCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Layout.BorderRadius.lg,
    padding: Layout.Spacing.md,
    ...Layout.Shadows.subtle,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  cardMetaLeft: {
    flex: 1,
    marginRight: 8,
  },
  entryTimestamp: {
    ...Typography.labelCaps,
    color: Colors.outline,
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  entryTitle: {
    ...Typography.headlineSm,
    color: Colors.onSurface,
  },
  moodBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Layout.BorderRadius.full,
    backgroundColor: Colors.surfaceContainer,
  },
  moodBadgeText: {
    ...Typography.labelCaps,
    color: Colors.onSecondaryContainer,
  },
  entryContent: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
    lineHeight: 22,
    marginBottom: Layout.Spacing.sm,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: Colors.borderSubtle,
  },
  readTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  readTimeText: {
    ...Typography.bodySm,
    color: Colors.outline,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  deleteMiniBtn: {
    padding: 4,
  },
  readMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  readMoreText: {
    ...Typography.labelMd,
    color: Colors.primary,
    fontWeight: '600',
  },
  inspirationCard: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: Layout.BorderRadius.lg,
    padding: Layout.Spacing.md,
    marginTop: Layout.Spacing.xs,
  },
  quoteHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  promptLabel: {
    ...Typography.labelCaps,
    color: Colors.primary,
    letterSpacing: 1.2,
  },
  quoteBody: {
    ...Typography.bodyMd,
    color: Colors.onSurface,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  quoteAuthor: {
    ...Typography.labelCaps,
    color: Colors.outline,
    marginTop: 8,
    letterSpacing: 1,
  },
  // Modal Sheet Form Styles
  modalForm: {
    gap: Layout.Spacing.md,
  },
  modalField: {
    gap: 6,
  },
  modalLabel: {
    ...Typography.labelCaps,
    color: Colors.outline,
    letterSpacing: 1,
  },
  drawerMoodPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  drawerMoodPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Layout.BorderRadius.full,
    backgroundColor: Colors.surfaceContainer,
  },
  drawerMoodPillActive: {
    backgroundColor: Colors.primaryContainer,
  },
  drawerMoodText: {
    color: Colors.onSurfaceVariant,
  },
  drawerMoodTextActive: {
    color: Colors.onPrimary,
    fontWeight: '700',
  },
  modalInput: {
    backgroundColor: Colors.surfaceContainerLow,
    color: Colors.onSurface,
    ...Typography.bodyMd,
    borderRadius: Layout.BorderRadius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  modalTextArea: {
    backgroundColor: Colors.surfaceContainerLow,
    color: Colors.onSurface,
    ...Typography.bodyMd,
    borderRadius: Layout.BorderRadius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 110,
    lineHeight: 20,
  },
  saveEntryBtn: {
    height: 48,
    borderRadius: Layout.BorderRadius.lg,
    backgroundColor: Colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Layout.Spacing.sm,
    ...Layout.Shadows.subtle,
  },
  saveEntryBtnText: {
    ...Typography.labelLg,
    color: Colors.onPrimary,
    fontWeight: '700',
  },
});
