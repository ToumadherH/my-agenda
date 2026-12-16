import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus } from 'lucide-react-native';
import Colors from '../../constants/Colors';
import Typography from '../../constants/Typography';
import Layout from '../../constants/Layout';
import Header from '../../components/Header';
import CalendarStrip from '../../components/CalendarStrip';
import EventCard from '../../components/EventCard';
import TaskItem from '../../components/TaskItem';
import ModalSheet from '../../components/ModalSheet';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { CalendarEvent, EventCategory } from '../../types/event';
import { Task, TaskPriority, TaskCategory } from '../../types/task';
import { formatDisplayDate, getTimeOfDayGreeting, parseLocalDate } from '../../utils/date';

export default function HomeDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    events,
    tasks,
    selectedDate,
    toggleTask,
    removeTask,
    removeEvent,
    addEvent,
    editEvent,
    addTask,
    editTask,
  } = useData();

  // Modals state
  const [eventModalVisible, setEventModalVisible] = useState(false);
  const [taskModalVisible, setTaskModalVisible] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Form states for Event Modal
  const [eventTitle, setEventTitle] = useState('');
  const [eventStartTime, setEventStartTime] = useState('09:30 AM');
  const [eventEndTime, setEventEndTime] = useState('10:30 AM');
  const [eventCategory, setEventCategory] = useState<EventCategory>('Work');
  const [eventLocation, setEventLocation] = useState('');

  // Form states for Task Modal
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('Medium');
  const [taskCategory, setTaskCategory] = useState<TaskCategory>('Personal');
  const [taskDueTime, setTaskDueTime] = useState('04:30 PM');

  // Filter events and tasks for the currently selected date
  const selectedEvents = events.filter((e) => e.date === selectedDate);
  const selectedTasks = tasks.filter((t) => t.date === selectedDate);

  // Progress metrics for selected date
  const totalTasks = selectedTasks.length;
  const completedTasks = selectedTasks.filter((t) => t.completed).length;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Formatted display date for greeting
  const selectedDateObj = parseLocalDate(selectedDate);
  const formattedHeaderDate = formatDisplayDate(selectedDateObj);
  const shortDateLabel = formatDisplayDate(selectedDateObj, { month: 'short', day: 'numeric' });
  const greeting = getTimeOfDayGreeting();

  const firstName = user?.name ? user.name.split(' ')[0] : 'Sarah';

  // Event Handlers
  const handleOpenAddEvent = () => {
    setEditingEvent(null);
    setEventTitle('');
    setEventStartTime('09:30 AM');
    setEventEndTime('10:30 AM');
    setEventCategory('Work');
    setEventLocation('');
    setEventModalVisible(true);
  };

  const handleOpenEditEvent = (event: CalendarEvent) => {
    setEditingEvent(event);
    setEventTitle(event.title);
    setEventStartTime(event.startTime);
    setEventEndTime(event.endTime);
    setEventCategory(event.category);
    setEventLocation(event.location || '');
    setEventModalVisible(true);
  };

  const handleSaveEvent = async () => {
    if (!eventTitle.trim()) return;
    if (editingEvent) {
      await editEvent(editingEvent.id, {
        title: eventTitle.trim(),
        startTime: eventStartTime,
        endTime: eventEndTime,
        category: eventCategory,
        location: eventLocation.trim() || undefined,
      });
    } else {
      await addEvent({
        title: eventTitle.trim(),
        date: selectedDate,
        startTime: eventStartTime,
        endTime: eventEndTime,
        category: eventCategory,
        location: eventLocation.trim() || undefined,
      });
    }
    setEventModalVisible(false);
  };

  // Task Handlers
  const handleOpenAddTask = () => {
    setEditingTask(null);
    setTaskTitle('');
    setTaskPriority('Medium');
    setTaskCategory('Personal');
    setTaskDueTime('04:30 PM');
    setTaskModalVisible(true);
  };

  const handleOpenEditTask = (task: Task) => {
    setEditingTask(task);
    setTaskTitle(task.title);
    setTaskPriority(task.priority);
    setTaskCategory(task.category);
    setTaskDueTime(task.dueTime || '');
    setTaskModalVisible(true);
  };

  const handleSaveTask = async () => {
    if (!taskTitle.trim()) return;
    if (editingTask) {
      await editTask(editingTask.id, {
        title: taskTitle.trim(),
        priority: taskPriority,
        category: taskCategory,
        dueTime: taskDueTime.trim() || undefined,
      });
    } else {
      await addTask({
        title: taskTitle.trim(),
        date: selectedDate,
        priority: taskPriority,
        category: taskCategory,
        dueTime: taskDueTime.trim() || undefined,
        completed: false,
      });
    }
    setTaskModalVisible(false);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Top Application Bar with Brandmark & Profile Avatar */}
      <Header />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Top Greeting & User Overview */}
        <View style={styles.greetingSection}>
          <View>
            <Text style={styles.dateSubtitle}>{formattedHeaderDate}</Text>
            <Text style={Typography.headlineMd}>{greeting}, {firstName}</Text>
          </View>
          <TouchableOpacity
            style={styles.avatarPill}
            onPress={() => router.push('/profile' as any)}
            activeOpacity={0.8}
          >
            <Text style={styles.avatarPillText}>{user?.avatarInitials || 'SJ'}</Text>
          </TouchableOpacity>
        </View>

        {/* Weekly Calendar Strip (7 Days) */}
        <CalendarStrip />

        {/* Selected Day's Events Section */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <View style={styles.headerLeft}>
              <Text style={Typography.headlineSm}>Events for {shortDateLabel}</Text>
              <Text style={styles.countBadge}>
                {selectedEvents.length} scheduled
              </Text>
            </View>
            <TouchableOpacity
              style={styles.addActionBtn}
              onPress={handleOpenAddEvent}
              activeOpacity={0.7}
            >
              <Plus size={16} color={Colors.primary} />
              <Text style={styles.addActionText}>Add Event</Text>
            </TouchableOpacity>
          </View>

          {selectedEvents.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No events scheduled for this day</Text>
            </View>
          ) : (
            selectedEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onEdit={handleOpenEditEvent}
                onDelete={removeEvent}
              />
            ))
          )}
        </View>

        {/* Selected Day's To-Do Tasks Section */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <View style={styles.headerLeft}>
              <Text style={Typography.headlineSm}>Today's Tasks</Text>
              <Text style={styles.countBadge}>
                {completedTasks} of {totalTasks} completed
              </Text>
            </View>
            <View style={styles.taskActionsRow}>
              <TouchableOpacity
                style={styles.addActionBtn}
                onPress={handleOpenAddTask}
                activeOpacity={0.7}
              >
                <Plus size={16} color={Colors.primary} />
                <Text style={styles.addActionText}>Add</Text>
              </TouchableOpacity>
              <Text style={styles.dotDivider}>•</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/todo' as any)}>
                <Text style={styles.viewAllText}>View All</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Dynamic Progress Bar */}
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${progressPercent}%` },
              ]}
            />
          </View>

          {selectedTasks.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No tasks for this day yet</Text>
            </View>
          ) : (
            selectedTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={toggleTask}
                onEdit={handleOpenEditTask}
                onDelete={removeTask}
              />
            ))
          )}
        </View>

        {/* Daily Motivational Note */}
        <View style={styles.quoteCard}>
          <Text style={styles.quoteLabel}>DAILY THOUGHT</Text>
          <Text style={styles.quoteText}>
            "Small steps still move you forward."
          </Text>
        </View>
      </ScrollView>

      {/* Add / Edit Event Bottom Sheet Modal */}
      <ModalSheet
        visible={eventModalVisible}
        onClose={() => setEventModalVisible(false)}
        title={editingEvent ? 'Edit Event' : 'New Event'}
        categoryTag={shortDateLabel}
      >
        <View style={styles.modalForm}>
          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>TITLE</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Strategy Review"
              placeholderTextColor={Colors.outline}
              value={eventTitle}
              onChangeText={setEventTitle}
            />
          </View>

          <View style={styles.modalRow}>
            <View style={[styles.modalField, { flex: 1 }]}>
              <Text style={styles.modalLabel}>START TIME</Text>
              <TextInput
                style={styles.modalInput}
                value={eventStartTime}
                onChangeText={setEventStartTime}
                placeholder="09:30 AM"
                placeholderTextColor={Colors.outline}
              />
            </View>
            <View style={[styles.modalField, { flex: 1 }]}>
              <Text style={styles.modalLabel}>END TIME</Text>
              <TextInput
                style={styles.modalInput}
                value={eventEndTime}
                onChangeText={setEventEndTime}
                placeholder="10:30 AM"
                placeholderTextColor={Colors.outline}
              />
            </View>
          </View>

          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>CATEGORY</Text>
            <View style={styles.categoryPillsRow}>
              {(['Work', 'Personal', 'Meeting', 'Design'] as EventCategory[]).map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.catPill,
                    eventCategory === cat && styles.catPillActive,
                  ]}
                  onPress={() => setEventCategory(cat)}
                >
                  <Text
                    style={[
                      styles.catPillText,
                      eventCategory === cat && styles.catPillTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>LOCATION / LINK (OPTIONAL)</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Video Call · Google Meet"
              placeholderTextColor={Colors.outline}
              value={eventLocation}
              onChangeText={setEventLocation}
            />
          </View>

          <View style={styles.modalActionButtons}>
            <TouchableOpacity
              style={styles.modalCancelBtn}
              onPress={() => setEventModalVisible(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalSaveBtn}
              onPress={handleSaveEvent}
            >
              <Text style={styles.modalSaveText}>
                {editingEvent ? 'Update' : 'Save Event'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ModalSheet>

      {/* Add / Edit Task Bottom Sheet Modal */}
      <ModalSheet
        visible={taskModalVisible}
        onClose={() => setTaskModalVisible(false)}
        title={editingTask ? 'Edit Task' : 'New Task'}
        categoryTag={shortDateLabel}
      >
        <View style={styles.modalForm}>
          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>TASK TITLE</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Review wireframes for client sign-off"
              placeholderTextColor={Colors.outline}
              value={taskTitle}
              onChangeText={setTaskTitle}
            />
          </View>

          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>PRIORITY</Text>
            <View style={styles.categoryPillsRow}>
              {(['High', 'Medium', 'Low'] as TaskPriority[]).map((pri) => (
                <TouchableOpacity
                  key={pri}
                  style={[
                    styles.catPill,
                    taskPriority === pri && styles.catPillActive,
                  ]}
                  onPress={() => setTaskPriority(pri)}
                >
                  <Text
                    style={[
                      styles.catPillText,
                      taskPriority === pri && styles.catPillTextActive,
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
            <View style={styles.categoryPillsRow}>
              {(['Personal', 'Work', 'Design', 'General'] as TaskCategory[]).map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.catPill,
                    taskCategory === cat && styles.catPillActive,
                  ]}
                  onPress={() => setTaskCategory(cat)}
                >
                  <Text
                    style={[
                      styles.catPillText,
                      taskCategory === cat && styles.catPillTextActive,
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
              onPress={() => setTaskModalVisible(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalSaveBtn}
              onPress={handleSaveTask}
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
    paddingBottom: Layout.Spacing.xl,
  },
  greetingSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Layout.Spacing.margin,
    paddingTop: Layout.Spacing.sm,
    paddingBottom: Layout.Spacing.md,
  },
  dateSubtitle: {
    ...Typography.bodySm,
    color: Colors.outline,
    marginBottom: 2,
  },
  avatarPill: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
    ...Layout.Shadows.subtle,
  },
  avatarPillText: {
    ...Typography.labelLg,
    color: Colors.primary,
    fontWeight: '700',
  },
  sectionContainer: {
    marginHorizontal: Layout.Spacing.margin,
    marginBottom: Layout.Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Layout.Spacing.xs,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  countBadge: {
    ...Typography.labelCaps,
    color: Colors.outline,
  },
  addActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  addActionText: {
    ...Typography.labelMd,
    color: Colors.primary,
    fontWeight: '600',
  },
  taskActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dotDivider: {
    color: Colors.outlineVariant,
    fontSize: 10,
  },
  viewAllText: {
    ...Typography.labelMd,
    color: Colors.outline,
  },
  progressTrack: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.secondaryContainer,
    overflow: 'hidden',
    marginBottom: Layout.Spacing.sm,
    marginTop: 2,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.primaryContainer,
    borderRadius: 2,
  },
  emptyCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Layout.BorderRadius.lg,
    padding: Layout.Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
  },
  emptyText: {
    ...Typography.bodySm,
    color: Colors.outline,
  },
  quoteCard: {
    marginHorizontal: Layout.Spacing.margin,
    backgroundColor: Colors.surfaceContainer,
    borderRadius: Layout.BorderRadius.lg,
    padding: Layout.Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Layout.Spacing.xs,
  },
  quoteLabel: {
    ...Typography.labelCaps,
    color: Colors.outline,
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  quoteText: {
    ...Typography.displayBrand,
    fontSize: 22,
    lineHeight: 26,
    color: Colors.onSurface,
    textAlign: 'center',
  },
  // Modal Sheet Form Styles
  modalForm: {
    gap: Layout.Spacing.md,
  },
  modalField: {
    gap: 4,
  },
  modalRow: {
    flexDirection: 'row',
    gap: Layout.Spacing.sm,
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
  categoryPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Layout.BorderRadius.full,
    backgroundColor: Colors.surfaceContainerLow,
  },
  catPillActive: {
    backgroundColor: Colors.primaryContainer,
  },
  catPillText: {
    ...Typography.labelMd,
    color: Colors.secondary,
  },
  catPillTextActive: {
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
