import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import Colors from '../constants/Colors';
import Typography from '../constants/Typography';
import Layout from '../constants/Layout';
import { JournalMood } from '../types/journal';

export const MOODS: (JournalMood | 'All')[] = [
  'All',
  'Calm',
  'Grateful',
  'Happy',
  'Excited',
  'Tired',
  'Sad',
];

interface MoodPillsProps {
  selectedMood: string;
  onSelectMood: (mood: string) => void;
  includeAll?: boolean;
}

export const MoodPills: React.FC<MoodPillsProps> = ({
  selectedMood,
  onSelectMood,
  includeAll = true,
}) => {
  const list = includeAll ? MOODS : MOODS.filter((m) => m !== 'All');

  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {list.map((mood) => {
          const isSelected = selectedMood.toLowerCase() === mood.toLowerCase();
          return (
            <TouchableOpacity
              key={mood}
              style={[styles.pill, isSelected ? styles.pillSelected : styles.pillUnselected]}
              onPress={() => onSelectMood(mood)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  Typography.labelMd,
                  styles.pillText,
                  isSelected ? styles.textSelected : styles.textUnselected,
                ]}
              >
                {mood}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Layout.Spacing.md,
  },
  container: {
    paddingHorizontal: Layout.Spacing.margin,
    gap: Layout.Spacing.sm,
    alignItems: 'center',
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: Layout.BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillSelected: {
    backgroundColor: Colors.primaryContainer,
    ...Layout.Shadows.subtle,
  },
  pillUnselected: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
  },
  pillText: {
    fontWeight: '600',
  },
  textSelected: {
    color: Colors.onPrimary,
  },
  textUnselected: {
    color: Colors.outline,
  },
});

export default MoodPills;
