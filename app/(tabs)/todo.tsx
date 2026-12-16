import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, Repeat } from 'lucide-react-native';
import Colors from '../../constants/Colors';
import Typography from '../../constants/Typography';
import Layout from '../../constants/Layout';
import Header from '../../components/Header';
import TaskItem from '../../components/TaskItem';
import ModalSheet from '../../components/ModalSheet';
import { useData } from '../../contexts/DataContext';
import { Task, TaskPriority, TaskCategory } from '../../types/task';
import { formatDisplayDate, getCalendarWeekDays, parseLocalDate } from '../../utils/date';

export default function TodoScreen() {
  const {
    tasks,
    selectedDate,
    setSelectedDate,
    toggleTask,
    addTask,
    editTask,
    removeTask,
  } = useData();

  // Filter tab: Today | Upcoming | Completed
  const [filterTab, setFilterTab] = useState<'today' | 'upcoming' | 'completed'>('today');

  // Modal Sheet state
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('Medium');
  const [taskCategory, setTaskCategory] = useState<TaskCategory>('Personal');
  const [taskDueTime, setTaskDueTime] = useState('04:30 PM');
  const [taskDate, setTaskDate] = useState(selectedDate);

  // Selected date info
  const selectedDateObj = parseLocalDate(selectedDate);
  const formattedHeaderDate = formatDisplayDate(selectedDateObj, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  // Calculate week dates for the horizontal scroller
  const weekDays = getCalendarWeekDays(selectedDate).map((day) => ({
    iso: day.iso,
    dayName: day.dayName,
    dayNum: day.dayNum,
  }));

  // Filtered lists
  const todayTasks = tasks.filter((t) => t.date === selectedDate);
  const completedTodayTasks = todayTasks.filter((t) => t.completed).length;
  const progressPercent = todayTasks.length > 0 ? Math.round((completedTodayTasks / todayTasks.length) * 100) : 0;

  const upcomingTasks = tasks.filter((t) => t.date > selectedDate && !t.completed);
  const allCompletedTasks = tasks.filter((t) => t.completed);

  // Active tasks count for top header
  const activeTasksCount = tasks.filter((t) => !t.completed).length;

  // Determine which tasks to display based on filter
  let displayedTasks: Task[] = [];
  if (filterTab === 'today') {
    displayedTasks = todayTasks;
  } else if (filterTab === 'upcoming') {
    displayedTasks = upcomingTasks;
  } else {
    displayedTasks = allCompletedTasks;
  }

  // Modal handlers
  const handleOpenAdd = () => {
    setEditingTask(null);
    setTaskTitle('');
    setTaskPriority('Medium');
    setTaskCategory('Personal');
    setTaskDueTime('04:30 PM');
    setTaskDate(selectedDate);
    setModalVisible(true);
  };

  const handleOpenEdit = (task: Task) => {
    setEditingTask(task);
    setTaskTitle(task.title);
    setTaskPriority(task.priority);
    setTaskCategory(task.category);
    setTaskDueTime(task.dueTime || '');
    setTaskDate(task.date);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!taskTitle.trim()) return;
    if (editingTask) {
      await editTask(editingTask.id, {
        title: taskTitle.trim(),
        priority: taskPriority,
        category: taskCategory,
        dueTime: taskDueTime.trim() || undefined,
        date: taskDate,
      });
    } else {
      await addTask({
        title: taskTitle.trim(),
        date: taskDate,
        priority: taskPriority,
        category: taskCategory,
        dueTime: taskDueTime.trim() || undefined,
        completed: false,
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
        {/* Screen Header & Title Context */}
        <View style={styles.headerContext}>
          <View style={styles.topMetaRow}>
            <Text style={styles.actionCenterText}>ACTION CENTER</Text>
            <View style={styles.activeTag}>
              <Repeat size={13} color={Colors.primary} />
              <Text style={styles.activeTagText}>{activeTasksCount} Active</Text>
            </View>
          </View>

          <View style={styles.titleRow}>
            <Text style={Typography.headlineMd}>My Tasks</Text>
            <Text style={styles.dateLabel}>{formattedHeaderDate}</Text>
          </View>
        </View>

        {/* Horizontal Week Scroller */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.weekScroller}
        >
          {weekDays.map((item) => {
            const isSelected = item.iso === selectedDate;
            return (
              <TouchableOpacity
                key={item.iso}
                style={[
                  styles.weekDayBtn,
                  isSelected ? styles.weekDayBtnSelected : styles.weekDayBtnNormal,
                ]}
                onPress={() => setSelectedDate(item.iso)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.weekDayLabel,
                    isSelected ? styles.weekTextSelected : styles.weekTextNormal,
                  ]}
                >
                  {item.dayName}
                </Text>
                <Text
                  style={[
                    styles.weekDayNum,
                    isSelected ? styles.weekTextSelected : styles.weekNumNormal,
                  ]}
                >
                  {item.dayNum}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Daily Momentum Progress Summary Card */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <View style={styles.momentumTitleRow}>
              <View style={styles.dotIndicator} />
              <Text style={Typography.headlineSm}>Daily Momentum</Text>
            </View>
            <Text style={styles.percentageText}>{progressPercent}%</Text>
          </View>

          <Text style={styles.progressSummary}>
            {completedTodayTasks} of {todayTasks.length} tasks completed today
          </Text>

          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${progressPercent}%` },
              ]}
            />
          </View>
        </View>

        {/* Segmented Filter Pills */}
        <View style={styles.filterPillsRow}>
          <TouchableOpacity
            style={[
              styles.filterPill,
              filterTab === 'today' ? styles.filterPillActive : styles.filterPillInactive,
            ]}
            onPress={() => setFilterTab('today')}
            activeOpacity={0.7}
          >
            <Text
              style={[
                Typography.labelMd,
                filterTab === 'today' ? styles.filterTextActive : styles.filterTextInactive,
              ]}
            >
              Today
            </Text>
            <View
              style={[
                styles.filterBadge,
                filterTab === 'today' ? styles.filterBadgeActive : styles.filterBadgeInactive,
              ]}
            >
              <Text
                style={[
                  Typography.labelCaps,
                  styles.filterBadgeText,
                  filterTab === 'today' && styles.filterBadgeTextActive,
                ]}
              >
                {todayTasks.length}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterPill,
              filterTab === 'upcoming' ? styles.filterPillActive : styles.filterPillInactive,
            ]}
            onPress={() => setFilterTab('upcoming')}
            activeOpacity={0.7}
          >
            <Text
              style={[
                Typography.labelMd,
                filterTab === 'upcoming' ? styles.filterTextActive : styles.filterTextInactive,
              ]}
            >
              Upcoming
            </Text>
            <View
              style={[
                styles.filterBadge,
                filterTab === 'upcoming' ? styles.filterBadgeActive : styles.filterBadgeInactive,
              ]}
            >
              <Text
                style={[
                  Typography.labelCaps,
                  styles.filterBadgeText,
                  filterTab === 'upcoming' && styles.filterBadgeTextActive,
                ]}
              >
                {upcomingTasks.length}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterPill,
              filterTab === 'completed' ? styles.filterPillActive : styles.filterPillInactive,
            ]}
            onPress={() => setFilterTab('completed')}
            activeOpacity={0.7}
          >
            <Text
              style={[
                Typography.labelMd,
                filterTab === 'completed' ? styles.filterTextActive : styles.filterTextInactive,
              ]}
            >
              Completed
            </Text>
            <View
              style={[
                styles.filterBadge,
                filterTab === 'completed' ? styles.filterBadgeActive : styles.filterBadgeInactive,
              ]}
            >
              <Text
                style={[
                  Typography.labelCaps,
                  styles.filterBadgeText,
                  filterTab === 'completed' && styles.filterBadgeTextActive,
                ]}
              >
                {allCompletedTasks.length}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Task List Section */}
        <View style={styles.tasksContainer}>
          <View style={styles.taskListHeader}>
            <Text style={Typography.labelCaps}>
              {filterTab === 'today'
                ? `TODAY • ${formattedHeaderDate.toUpperCase()}`
                : filterTab === 'upcoming'
                ? 'UPCOMING • SCHEDULED'
                : 'COMPLETED TASKS'}
            </Text>
            <Text style={Typography.labelCaps}>
              {displayedTasks.length} {displayedTasks.length === 1 ? 'TASK' : 'TASKS'}
            </Text>
          </View>

          {displayedTasks.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                {filterTab === 'today'
                  ? 'No tasks for today. Tap "+ Add New Task" below!'
                  : filterTab === 'upcoming'
                  ? 'No upcoming tasks planned'
                  : 'No completed tasks yet'}
              </Text>
            </View>
          ) : (
            displayedTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={toggleTask}
                onEdit={handleOpenEdit}
                onDelete={removeTask}
              />
            ))
          )}
        </View>

        {/* Add New Task Centered CTA Button */}
        <View style={styles.ctaWrapper}>
          <TouchableOpacity
            style={styles.ctaButton}
            onPress={handleOpenAdd}
            activeOpacity={0.88}
          >
            <Plus size={20} color={Colors.onPrimary} />
            <Text style={styles.ctaText}>Add New Task</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Add / Edit Task Modal Sheet */}
      <ModalSheet
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={editingTask ? 'Edit Task' : 'New Task'}
        categoryTag={formattedHeaderDate}
      >
        <View style={styles.modalForm}>
          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>TASK TITLE</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Prepare presentation deck"
              placeholderTextColor={Colors.outline}
              value={taskTitle}
              onChangeText={setTaskTitle}
            />
          </View>

          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>PRIORITY</Text>
            <View style={styles.pillsRow}>
              {(['High', 'Medium', 'Low'] as TaskPriority[]).map((pri) => (
                <TouchableOpacity
                  key={pri}
                  style={[
                    styles.choicePill,
                    taskPriority === pri && styles.choicePillActive,
                  ]}
                  onPress={() => setTaskPriority(pri)}
                >
                  <Text
                    style={[
                      styles.choicePillText,
                      taskPriority === pri && styles.choicePillTextActive,
                    ]}
                  >
                    {pri}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>CATEGORY</Text>
            <View style={styles.pillsRow}>
              {(['Personal', 'Work', 'Design', 'General'] as TaskCategory[]).map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.choicePill,
                    taskCategory === cat && styles.choicePillActive,
                  ]}
                  onPress={() => setTaskCategory(cat)}
                >
                  <Text
                    style={[
                      styles.choicePillText,
                      taskCategory === cat && styles.choicePillTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>DUE TIME (OPTIONAL)</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. 05:00 PM or Self-paced"
              placeholderTextColor={Colors.outline}
              value={taskDueTime}
              onChangeText={setTaskDueTime}
            />
          </View>

          <View style={styles.modalActionButtons}>
            <TouchableOpacity
              style={styles.modalCancelBtn}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalSaveBtn}
              onPress={handleSave}
            >
              <Text style={styles.modalSaveText}>
                {editingTask ? 'Update' : 'Save Task'}
              </Text>
            </TouchableOpacity>
          </View>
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
    paddingBottom: Layout.Spacing.xl * 1.5,
  },
  headerContext: {
    paddingHorizontal: Layout.Spacing.margin,
    paddingTop: Layout.Spacing.sm,
    paddingBottom: Layout.Spacing.xs,
  },
  topMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  actionCenterText: {
    ...Typography.labelCaps,
    color: Colors.outline,
    letterSpacing: 1.2,
  },
  activeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  activeTagText: {
    ...Typography.labelMd,
    color: Colors.primary,
    fontWeight: '600',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  dateLabel: {
    ...Typography.labelMd,
    color: Colors.onSurfaceVariant,
  },
  weekScroller: {
    paddingHorizontal: Layout.Spacing.margin,
    paddingVertical: Layout.Spacing.sm,
    gap: 8,
  },
  weekDayBtn: {
    width: 48,
    height: 56,
    borderRadius: Layout.BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekDayBtnNormal: {
    backgroundColor: Colors.surfaceContainerLow,
  },
  weekDayBtnSelected: {
    backgroundColor: Colors.primaryContainer,
    ...Layout.Shadows.subtle,
  },
  weekDayLabel: {
    ...Typography.labelCaps,
    fontSize: 9,
  },
  weekDayNum: {
    ...Typography.labelLg,
    fontWeight: '700',
    marginTop: 2,
  },
  weekTextSelected: {
    color: Colors.onPrimary,
  },
  weekTextNormal: {
    color: Colors.outline,
  },
  weekNumNormal: {
    color: Colors.onSurface,
  },
  progressCard: {
    marginHorizontal: Layout.Spacing.margin,
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Layout.BorderRadius.lg,
    padding: Layout.Spacing.md,
    marginBottom: Layout.Spacing.md,
    ...Layout.Shadows.subtle,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  momentumTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dotIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primaryContainer,
  },
  percentageText: {
    ...Typography.labelMd,
    color: Colors.primary,
    fontWeight: '700',
  },
  progressSummary: {
    ...Typography.bodySm,
    color: Colors.onSurfaceVariant,
    marginTop: 4,
    marginBottom: 8,
  },
  progressBarTrack: {
    width: '100%',
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.surfaceContainer,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.primaryContainer,
    borderRadius: 3,
  },
  filterPillsRow: {
    flexDirection: 'row',
    paddingHorizontal: Layout.Spacing.margin,
    gap: 8,
    marginBottom: Layout.Spacing.md,
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Layout.BorderRadius.full,
  },
  filterPillActive: {
    backgroundColor: Colors.secondaryContainer,
    ...Layout.Shadows.subtle,
  },
  filterPillInactive: {
    backgroundColor: Colors.surfaceContainerLow,
  },
  filterTextActive: {
    color: Colors.onSecondaryContainer,
    fontWeight: '700',
  },
  filterTextInactive: {
    color: Colors.onSurfaceVariant,
  },
  filterBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeActive: {
    backgroundColor: Colors.primaryContainer,
  },
  filterBadgeInactive: {
    backgroundColor: Colors.surfaceContainerHighest,
  },
  filterBadgeText: {
    fontSize: 9,
    color: Colors.onSurfaceVariant,
  },
  filterBadgeTextActive: {
    color: Colors.onPrimary,
    fontWeight: '700',
  },
  tasksContainer: {
    paddingHorizontal: Layout.Spacing.margin,
  },
  taskListHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Layout.Spacing.sm,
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
  ctaWrapper: {
    alignItems: 'center',
    marginTop: Layout.Spacing.lg,
    paddingHorizontal: Layout.Spacing.margin,
  },
  ctaButton: {
    width: '100%',
    maxWidth: 280,
    height: 48,
    borderRadius: Layout.BorderRadius.lg,
    backgroundColor: Colors.primaryContainer,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    ...Layout.Shadows.card,
  },
  ctaText: {
    ...Typography.labelLg,
    color: Colors.onPrimary,
    fontWeight: '700',
  },
  // Modal Sheet Form Styles
  modalForm: {
    gap: Layout.Spacing.md,
  },
  modalField: {
    gap: 4,
  },
  modalLabel: {
    ...Typography.labelCaps,
    color: Colors.outline,
  },
  modalInput: {
    backgroundColor: Colors.surfaceContainerLow,
    color: Colors.onSurface,
    ...Typography.bodyMd,
    borderRadius: Layout.BorderRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  choicePill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Layout.BorderRadius.full,
    backgroundColor: Colors.surfaceContainerLow,
  },
  choicePillActive: {
    backgroundColor: Colors.primaryContainer,
  },
  choicePillText: {
    ...Typography.labelMd,
    color: Colors.secondary,
  },
  choicePillTextActive: {
    color: Colors.onPrimary,
    fontWeight: '700',
  },
  modalActionButtons: {
    flexDirection: 'row',
    gap: Layout.Spacing.sm,
    marginTop: Layout.Spacing.sm,
  },
  modalCancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: Layout.BorderRadius.md,
    backgroundColor: Colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: {
    ...Typography.labelLg,
    color: Colors.secondary,
  },
  modalSaveBtn: {
    flex: 1,
    height: 46,
    borderRadius: Layout.BorderRadius.md,
    backgroundColor: Colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    ...Layout.Shadows.subtle,
  },
  modalSaveText: {
    ...Typography.labelLg,
    color: Colors.onPrimary,
    fontWeight: '700',
  },
});
