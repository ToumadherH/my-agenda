import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import Colors from '../constants/Colors';
import Typography from '../constants/Typography';
import Layout from '../constants/Layout';
import { useData } from '../contexts/DataContext';
import { addDays, formatDisplayDate, getCalendarWeekDays, parseLocalDate } from '../utils/date';

interface CalendarStripProps {
  onDateChange?: (date: string) => void;
  showFullCalendarLink?: boolean;
}

export const CalendarStrip: React.FC<CalendarStripProps> = ({
  onDateChange,
  showFullCalendarLink = true,
}) => {
  const router = useRouter();
  const { selectedDate, setSelectedDate, events } = useData();

  // Helper to format/parse dates
  const currentSelected = parseLocalDate(selectedDate);
  const weekDays = getCalendarWeekDays(selectedDate);

  const days = weekDays.map((item) => {
    const iso = item.iso;
    const dayName = item.dayName;
    const dayNum = item.dayNum;
    const hasEvents = events.some(e => e.date === iso);
    return { date: item.date, iso, dayName, dayNum, hasEvents };
  });

  const monthYearLabel = formatDisplayDate(currentSelected, { month: 'long', year: 'numeric' });

  const handlePrevWeek = () => {
    const iso = addDays(selectedDate, -7);
    setSelectedDate(iso);
    if (onDateChange) onDateChange(iso);
  };

  const handleNextWeek = () => {
    const iso = addDays(selectedDate, 7);
    setSelectedDate(iso);
    if (onDateChange) onDateChange(iso);
  };

  const handleSelectDay = (iso: string) => {
    setSelectedDate(iso);
    if (onDateChange) onDateChange(iso);
  };

  return (
    <View style={styles.container}>
      {/* Header Row */}
      <View style={styles.headerRow}>
        <View style={styles.monthSelector}>
          <Text style={Typography.headlineSm}>{monthYearLabel}</Text>
          <View style={styles.chevronGroup}>
            <TouchableOpacity onPress={handlePrevWeek} style={styles.chevronBtn} hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}>
              <ChevronLeft size={18} color={Colors.outline} />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleNextWeek} style={styles.chevronBtn} hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}>
              <ChevronRight size={18} color={Colors.outline} />
            </TouchableOpacity>
          </View>
        </View>

        {showFullCalendarLink && (
          <TouchableOpacity onPress={() => router.push('/(tabs)/calendar' as any)}>
            <Text style={styles.linkText}>View Full Calendar</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* 7-Day Matrix Strip */}
      <View style={styles.stripCard}>
        {days.map((item) => {
          const isSelected = item.iso === selectedDate;
          return (
            <TouchableOpacity
              key={item.iso}
              style={[styles.dayCell, isSelected && styles.dayCellSelected]}
              onPress={() => handleSelectDay(item.iso)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  Typography.labelCaps,
                  styles.dayLabel,
                  isSelected && styles.dayTextSelected,
                ]}
              >
                {item.dayName}
              </Text>
              <Text
                style={[
                  Typography.labelLg,
                  styles.dayNum,
                  isSelected && styles.dayTextSelected,
                ]}
              >
                {item.dayNum}
              </Text>

              {/* Indicator Dot */}
              <View
                style={[
                  styles.dot,
                  item.hasEvents && (isSelected ? styles.dotWhite : styles.dotPink),
                ]}
              />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: Layout.Spacing.margin,
    marginBottom: Layout.Spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Layout.Spacing.sm,
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  chevronGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 4,
  },
  chevronBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkText: {
    ...Typography.labelMd,
    color: Colors.primary,
  },
  stripCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Layout.BorderRadius.lg,
    padding: Layout.Spacing.sm,
    ...Layout.Shadows.subtle,
  },
  dayCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Layout.Spacing.sm,
    borderRadius: Layout.BorderRadius.md,
  },
  dayCellSelected: {
    backgroundColor: Colors.primaryContainer,
    ...Layout.Shadows.subtle,
  },
  dayLabel: {
    color: Colors.outline,
    marginBottom: 2,
  },
  dayNum: {
    color: Colors.onSurface,
    fontWeight: '700',
  },
  dayTextSelected: {
    color: Colors.onPrimary,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 4,
    backgroundColor: 'transparent',
  },
  dotPink: {
    backgroundColor: Colors.primaryContainer,
  },
  dotWhite: {
    backgroundColor: Colors.onPrimary,
  },
});

export default CalendarStrip;
