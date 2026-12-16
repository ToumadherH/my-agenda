import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Check, Edit2, Trash2 } from 'lucide-react-native';
import { Task } from '../types/task';
import Colors from '../constants/Colors';
import Typography from '../constants/Typography';
import Layout from '../constants/Layout';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (id: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, onToggle, onEdit, onDelete }) => {
  const handleDelete = () => {
    Alert.alert(
      'Delete Task',
      `Are you sure you want to delete "${task.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDelete && onDelete(task.id),
        },
      ]
    );
  };

  const getPriorityBadgeStyle = () => {
    switch (task.priority) {
      case 'High':
        return {
          bg: Colors.priorityHighBg,
          text: Colors.priorityHighText,
        };
      case 'Medium':
        return {
          bg: Colors.priorityMediumBg,
          text: Colors.priorityMediumText,
        };
      case 'Low':
      default:
        return {
          bg: Colors.priorityLowBg,
          text: Colors.priorityLowText,
        };
    }
  };

  const priorityStyle = getPriorityBadgeStyle();

  return (
    <View style={[styles.card, task.completed && styles.cardCompleted]}>
      {/* Tactile Checkbox */}
      <TouchableOpacity
        style={[
          styles.checkbox,
          task.completed ? styles.checkboxChecked : styles.checkboxUnchecked,
        ]}
        onPress={() => onToggle(task.id)}
        activeOpacity={0.7}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        {task.completed && <Check size={13} color={Colors.onPrimary} strokeWidth={3} />}
      </TouchableOpacity>

      {/* Task Content */}
      <TouchableOpacity
        style={styles.textContainer}
        onPress={() => onToggle(task.id)}
        activeOpacity={0.7}
      >
        <Text
          style={[
            Typography.bodyMd,
            styles.title,
            task.completed && styles.titleCompleted,
          ]}
          numberOfLines={2}
        >
          {task.title}
        </Text>

        <View style={styles.metaRow}>
          {task.category && (
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{task.category}</Text>
            </View>
          )}

          {task.dueTime ? (
            <Text style={styles.dueTimeText}>{task.dueTime}</Text>
          ) : null}
        </View>
      </TouchableOpacity>

      {/* Priority Pill or Actions */}
      <View style={styles.rightArea}>
        {!task.completed && task.priority && (
          <View style={[styles.priorityPill, { backgroundColor: priorityStyle.bg }]}>
            <Text style={[styles.priorityText, { color: priorityStyle.text }]}>
              {task.priority}
            </Text>
          </View>
        )}

        <View style={styles.actionButtons}>
          {onEdit && (
            <TouchableOpacity
              style={styles.miniBtn}
              onPress={() => onEdit(task)}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <Edit2 size={13} color={Colors.outline} />
            </TouchableOpacity>
          )}
          {onDelete && (
            <TouchableOpacity
              style={styles.miniBtn}
              onPress={handleDelete}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <Trash2 size={13} color={Colors.outline} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Layout.BorderRadius.lg,
    padding: Layout.Spacing.md,
    marginBottom: Layout.Spacing.sm,
    ...Layout.Shadows.subtle,
  },
  cardCompleted: {
    opacity: 0.8,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Layout.Spacing.md,
  },
  checkboxUnchecked: {
    borderWidth: 1.5,
    borderColor: Colors.borderSubtle,
    backgroundColor: Colors.surfaceContainerLow,
  },
  checkboxChecked: {
    backgroundColor: Colors.primaryContainer,
  },
  textContainer: {
    flex: 1,
    marginRight: Layout.Spacing.sm,
  },
  title: {
    color: Colors.onSurface,
  },
  titleCompleted: {
    color: Colors.outline,
    textDecorationLine: 'line-through',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  categoryBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 4,
    backgroundColor: Colors.surfaceContainerLow,
  },
  categoryText: {
    ...Typography.labelCaps,
    fontSize: 9,
    color: Colors.onSurfaceVariant,
  },
  dueTimeText: {
    ...Typography.labelCaps,
    fontSize: 10,
    color: Colors.outline,
  },
  rightArea: {
    alignItems: 'flex-end',
    gap: 4,
  },
  priorityPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Layout.BorderRadius.full,
  },
  priorityText: {
    ...Typography.labelCaps,
    fontSize: 9,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  miniBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceContainerLow,
  },
});

export default TaskItem;
