import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Clock, Edit2, Trash2 } from 'lucide-react-native';
import { CalendarEvent } from '../types/event';
import Colors from '../constants/Colors';
import Typography from '../constants/Typography';
import Layout from '../constants/Layout';

interface EventCardProps {
  event: CalendarEvent;
  onEdit?: (event: CalendarEvent) => void;
  onDelete?: (id: string) => void;
}

export const EventCard: React.FC<EventCardProps> = ({ event, onEdit, onDelete }) => {
  const handleDelete = () => {
    Alert.alert(
      'Delete Event',
      `Are you sure you want to delete "${event.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDelete && onDelete(event.id),
        },
      ]
    );
  };

  const isDesignCategory = event.category === 'Design';
  const accentColor = isDesignCategory ? Colors.secondaryContainer : Colors.primaryContainer;

  return (
    <View style={styles.card}>
      {/* Left accent bar */}
      <View style={[styles.accentBar, { backgroundColor: accentColor }]} />

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1}>
            {event.title}
          </Text>
          <View style={[styles.categoryBadge, { backgroundColor: Colors.surfaceContainer }]}>
            <Text style={styles.categoryText}>{event.category}</Text>
          </View>
        </View>

        <View style={styles.metaRow}>
          <Clock size={13} color={Colors.outline} />
          <Text style={styles.timeText}>
            {event.startTime} – {event.endTime}
          </Text>
          {event.location ? (
            <Text style={styles.locationText} numberOfLines={1}>
              • {event.location}
            </Text>
          ) : null}
        </View>

        {event.description ? (
          <Text style={styles.descText} numberOfLines={2}>
            {event.description}
          </Text>
        ) : null}
      </View>

      {/* Action buttons */}
      <View style={styles.actions}>
        {onEdit && (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => onEdit(event)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Edit2 size={15} color={Colors.outline} />
          </TouchableOpacity>
        )}
        {onDelete && (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={handleDelete}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Trash2 size={15} color={Colors.outline} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Layout.BorderRadius.lg,
    padding: Layout.Spacing.md,
    marginBottom: Layout.Spacing.sm,
    position: 'relative',
    overflow: 'hidden',
    ...Layout.Shadows.subtle,
  },
  accentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 5,
  },
  content: {
    flex: 1,
    paddingLeft: Layout.Spacing.sm,
    paddingRight: Layout.Spacing.xs,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  title: {
    ...Typography.headlineSm,
    flex: 1,
    marginRight: 6,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Layout.BorderRadius.full,
  },
  categoryText: {
    ...Typography.labelCaps,
    color: Colors.onPrimaryContainer,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  timeText: {
    ...Typography.labelCaps,
    color: Colors.outline,
  },
  locationText: {
    ...Typography.bodySm,
    color: Colors.secondary,
    flex: 1,
  },
  descText: {
    ...Typography.bodySm,
    color: Colors.secondary,
    marginTop: 4,
    lineHeight: 18,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'center',
  },
  iconButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceContainerLow,
  },
});

export default EventCard;
