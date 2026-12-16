import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, ChevronRight, Plus, CheckSquare, ArrowUpRight } from 'lucide-react-native';
import Colors from '../../constants/Colors';
import Typography from '../../constants/Typography';
import Layout from '../../constants/Layout';
import Header from '../../components/Header';
import EventCard from '../../components/EventCard';
import ModalSheet from '../../components/ModalSheet';
import { useData } from '../../contexts/DataContext';
import { CalendarEvent, EventCategory } from '../../types/event';
import {
  addDays,
  addMonths,
  formatDisplayDate,
  formatLocalDate,
  getCalendarMonthGrid,
  getCalendarWeekDays,
  getTodayLocalDateString,
  parseLocalDate,
} from '../../utils/date';

export default function CalendarScreen() {
  const {
    events,
    selectedDate,
    setSelectedDate,
    addEvent,
    editEvent,
    removeEvent,
  } = useData();

  // View mode switcher: Month, Week, Day
  const [viewMode, setViewMode] = useState<'Month' | 'Week' | 'Day'>('Month');

  // Month navigation state
  const [currentViewingDate, setCurrentViewingDate] = useState(() => parseLocalDate(selectedDate));

  useEffect(() => {
    setCurrentViewingDate(parseLocalDate(selectedDate));
  }, [selectedDate]);

  // Modal Sheet states
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [eventTitle, setEventTitle] = useState('');
  const [eventStartTime, setEventStartTime] = useState('04:00 PM');
  const [eventEndTime, setEventEndTime] = useState('05:00 PM');
  const [eventCategory, setEventCategory] = useState<EventCategory>('Work');
  const [eventLocation, setEventLocation] = useState('');

  const monthLabel = formatDisplayDate(currentViewingDate, { month: 'long', year: 'numeric' });
  const selectedDateObj = parseLocalDate(selectedDate);
  const selectedFormattedSchedule = formatDisplayDate(selectedDateObj, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  // Events filtered for the selected date
  const selectedEvents = events.filter((e) => e.date === selectedDate);

  const handlePrev = () => {
    if (viewMode === 'Month') {
      setCurrentViewingDate(addMonths(currentViewingDate, -1));
    } else if (viewMode === 'Week') {
      const previous = addDays(selectedDate, -7);
      setSelectedDate(previous);
      setCurrentViewingDate(parseLocalDate(previous));
    } else {
      const previous = addDays(selectedDate, -1);
      setSelectedDate(previous);
      setCurrentViewingDate(parseLocalDate(previous));
    }
  };

  const handleNext = () => {
    if (viewMode === 'Month') {
      setCurrentViewingDate(addMonths(currentViewingDate, 1));
    } else if (viewMode === 'Week') {
      const next = addDays(selectedDate, 7);
      setSelectedDate(next);
      setCurrentViewingDate(parseLocalDate(next));
    } else {
      const next = addDays(selectedDate, 1);
      setSelectedDate(next);
      setCurrentViewingDate(parseLocalDate(next));
    }
  };

  const handleJumpToday = () => {
    const today = getTodayLocalDateString();
    setCurrentViewingDate(parseLocalDate(today));
    setSelectedDate(today);
  };

  const calendarCells = getCalendarMonthGrid(formatLocalDate(currentViewingDate)).map((cell) => ({
    ...cell,
    hasEvents: events.some((event) => event.date === cell.iso),
  }));
  const weekDays = getCalendarWeekDays(selectedDate);
  const weekStart = parseLocalDate(weekDays[0].iso);
  const weekEnd = parseLocalDate(weekDays[6].iso);
  const viewLabel = viewMode === 'Month'
    ? monthLabel
    : viewMode === 'Week'
      ? `${formatDisplayDate(weekStart, { month: 'short', day: 'numeric' })} – ${formatDisplayDate(weekEnd, { month: 'short', day: 'numeric', year: 'numeric' })}`
      : formatDisplayDate(selectedDateObj, { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' });

  // Event modal handlers
  const handleOpenAdd = () => {
    setEditingEvent(null);
    setEventTitle('');
    setEventStartTime('04:00 PM');
    setEventEndTime('05:00 PM');
    setEventCategory('Work');
    setEventLocation('');
    setModalVisible(true);
  };

  const handleOpenEdit = (event: CalendarEvent) => {
    setEditingEvent(event);
    setEventTitle(event.title);
    setEventStartTime(event.startTime);
    setEventEndTime(event.endTime);
    setEventCategory(event.category);
    setEventLocation(event.location || '');
    setModalVisible(true);
  };

  const handleSave = async () => {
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
    setModalVisible(false);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* View Switcher Segmented Control (Month / Week / Day) */}
        <View style={styles.viewSwitcherContainer}>
          <View style={styles.segmentedControl}>
            {(['Month', 'Week', 'Day'] as const).map((mode) => (
              <TouchableOpacity
                key={mode}
                style={[
                  styles.segmentBtn,
                  viewMode === mode && styles.segmentBtnActive,
                ]}
                onPress={() => setViewMode(mode)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    Typography.labelMd,
                    viewMode === mode
                      ? styles.segmentTextActive
                      : styles.segmentTextInactive,
                  ]}
                >
                  {mode}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Month Navigation & Controls */}
        <View style={styles.monthNavRow}>
          <View style={styles.monthNavLeft}>
            <Text style={Typography.headlineMd}>{viewLabel}</Text>
            <TouchableOpacity style={styles.todayPill} onPress={handleJumpToday}>
              <Text style={styles.todayText}>Today</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.navChevrons}>
            <TouchableOpacity
              style={styles.chevronBox}
              onPress={handlePrev}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <ChevronLeft size={18} color={Colors.secondary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.chevronBox}
              onPress={handleNext}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <ChevronRight size={18} color={Colors.secondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Calendar Matrix Card */}
        <View style={styles.calendarMatrixCard}>
          {/* Day of Week Headers */}
          {viewMode !== 'Day' && (
            <View style={styles.weekHeaderRow}>
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => (
                <Text key={idx} style={styles.weekDayHeader}>{day}</Text>
              ))}
            </View>
          )}

          {viewMode === 'Month' && (
            <View style={styles.gridContainer}>
              {calendarCells.map((cell) => {
                const isSelected = cell.iso === selectedDate;
                return (
                  <TouchableOpacity
                    key={cell.iso}
                    style={styles.gridCell}
                    onPress={() => {
                      setSelectedDate(cell.iso);
                      if (!cell.isCurrentMonth) setCurrentViewingDate(parseLocalDate(cell.iso));
                    }}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.cellCircle, isSelected && styles.cellCircleSelected]}>
                      <Text style={[
                        Typography.bodyMd,
                        cell.isCurrentMonth ? styles.cellTextCurrent : styles.cellTextOther,
                        isSelected && styles.cellTextSelected,
                      ]}>{cell.dayNum}</Text>
                    </View>
                    <View style={[
                      styles.matrixDot,
                      cell.hasEvents && (isSelected ? styles.matrixDotSelected : styles.matrixDotActive),
                    ]} />
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {viewMode === 'Week' && (
            <View style={styles.gridContainer}>
              {weekDays.map((day) => {
                const isSelected = day.iso === selectedDate;
                const hasEvents = events.some((event) => event.date === day.iso);
                return (
                  <TouchableOpacity
                    key={day.iso}
                    style={[styles.gridCell, { height: 64 }]}
                    onPress={() => {
                      setSelectedDate(day.iso);
                      setCurrentViewingDate(parseLocalDate(day.iso));
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.weekDayHeader}>{day.dayName}</Text>
                    <View style={[styles.cellCircle, isSelected && styles.cellCircleSelected]}>
                      <Text style={[
                        Typography.bodyMd,
                        styles.cellTextCurrent,
                        isSelected && styles.cellTextSelected,
                      ]}>{day.dayNum}</Text>
                    </View>
                    <View style={[
                      styles.matrixDot,
                      hasEvents && (isSelected ? styles.matrixDotSelected : styles.matrixDotActive),
                    ]} />
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {viewMode === 'Day' && (
            <View style={styles.dayViewContainer}>
              <View style={[styles.cellCircle, styles.cellCircleSelected]}>
                <Text style={[Typography.headlineMd, styles.cellTextSelected]}>
                  {selectedDateObj.getDate()}
                </Text>
              </View>
              <Text style={[Typography.bodyMd, styles.dayViewText]}>
                {formatDisplayDate(selectedDateObj, { weekday: 'long', month: 'long', day: 'numeric' })}
              </Text>
            </View>
          )}
        </View>

        {/* Schedule Header & Add Button */}
        <View style={styles.scheduleHeaderRow}>
          <View style={styles.scheduleHeaderLeft}>
            <View style={styles.scheduleBarAccent} />
            <Text style={Typography.headlineSm}>
              Schedule · {selectedFormattedSchedule}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.addEventPill}
            onPress={handleOpenAdd}
            activeOpacity={0.8}
          >
            <Plus size={15} color={Colors.onPrimaryContainer} />
            <Text style={styles.addEventText}>Add Event</Text>
          </TouchableOpacity>
        </View>

        {/* Agenda Events List */}
        <View style={styles.eventsList}>
          {selectedEvents.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No events for this date</Text>
            </View>
          ) : (
            selectedEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onEdit={handleOpenEdit}
                onDelete={removeEvent}
              />
            ))
          )}
        </View>

        {/* Ambient Visual Micro-Card / Daily Focus Note */}
        <View style={styles.focusNoteCard}>
          <View style={styles.focusNoteLeft}>
            <View style={styles.focusIconBox}>
              <CheckSquare size={18} color={Colors.primary} />
            </View>
            <View>
              <Text style={styles.focusNoteTitle}>Focus of the Day</Text>
              <Text style={styles.focusNoteSub}>Complete sprint design sign-off</Text>
            </View>
          </View>
          <ArrowUpRight size={18} color={Colors.outline} />
        </View>
      </ScrollView>

      {/* Add / Edit Event Bottom Sheet Modal */}
      <ModalSheet
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={editingEvent ? 'Edit Event' : 'New Event'}
        categoryTag={selectedFormattedSchedule}
      >
        <View style={styles.modalForm}>
          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>TITLE</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Design Critique"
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
                placeholder="04:00 PM"
                placeholderTextColor={Colors.outline}
              />
            </View>
            <View style={[styles.modalField, { flex: 1 }]}>
              <Text style={styles.modalLabel}>END TIME</Text>
              <TextInput
                style={styles.modalInput}
                value={eventEndTime}
                onChangeText={setEventEndTime}
                placeholder="05:00 PM"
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
            <Text style={styles.modalLabel}>LOCATION / CALL</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Google Meet or Studio Delta"
              placeholderTextColor={Colors.outline}
              value={eventLocation}
              onChangeText={setEventLocation}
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
                {editingEvent ? 'Update' : 'Save Event'}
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
  viewSwitcherContainer: {
    paddingHorizontal: Layout.Spacing.margin,
    paddingTop: Layout.Spacing.xs,
    paddingBottom: Layout.Spacing.sm,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceContainer,
    borderRadius: Layout.BorderRadius.lg,
    padding: 3,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 7,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Layout.BorderRadius.md,
  },
  segmentBtnActive: {
    backgroundColor: Colors.primaryContainer,
    ...Layout.Shadows.subtle,
  },
  segmentTextActive: {
    color: Colors.onPrimary,
    fontWeight: '700',
  },
  segmentTextInactive: {
    color: Colors.secondary,
  },
  monthNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Layout.Spacing.margin,
    paddingVertical: Layout.Spacing.sm,
  },
  monthNavLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  todayPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Layout.BorderRadius.full,
    backgroundColor: Colors.secondaryContainer,
  },
  todayText: {
    ...Typography.labelCaps,
    color: Colors.onSecondaryContainer,
  },
  navChevrons: {
    flexDirection: 'row',
    gap: 4,
  },
  chevronBox: {
    width: 34,
    height: 34,
    borderRadius: Layout.BorderRadius.md,
    backgroundColor: Colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
    ...Layout.Shadows.subtle,
  },
  calendarMatrixCard: {
    marginHorizontal: Layout.Spacing.margin,
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Layout.BorderRadius.lg,
    padding: Layout.Spacing.sm,
    marginBottom: Layout.Spacing.lg,
    ...Layout.Shadows.subtle,
  },
  weekHeaderRow: {
    flexDirection: 'row',
    paddingBottom: Layout.Spacing.xs,
  },
  weekDayHeader: {
    flex: 1,
    textAlign: 'center',
    ...Typography.labelCaps,
    color: Colors.outline,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  gridCell: {
    width: `${100 / 7}%`,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  dayViewContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Layout.Spacing.md,
  },
  dayViewText: {
    marginTop: Layout.Spacing.xs,
    color: Colors.onSurface,
  },
  cellCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellCircleSelected: {
    backgroundColor: Colors.primaryContainer,
    ...Layout.Shadows.subtle,
  },
  cellTextCurrent: {
    color: Colors.onSurface,
    fontWeight: '600',
  },
  cellTextOther: {
    color: Colors.outlineVariant,
    fontSize: 12,
  },
  cellTextSelected: {
    color: Colors.onPrimary,
    fontWeight: '700',
  },
  matrixDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 2,
    backgroundColor: 'transparent',
  },
  matrixDotActive: {
    backgroundColor: Colors.primaryContainer,
  },
  matrixDotSelected: {
    backgroundColor: Colors.primaryContainer,
  },
  scheduleHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Layout.Spacing.margin,
    marginBottom: Layout.Spacing.sm,
  },
  scheduleHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  scheduleBarAccent: {
    width: 4,
    height: 16,
    borderRadius: 2,
    backgroundColor: Colors.primaryContainer,
  },
  addEventPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Layout.BorderRadius.md,
    backgroundColor: Colors.surfaceContainer,
  },
  addEventText: {
    ...Typography.labelMd,
    color: Colors.onPrimaryContainer,
    fontWeight: '600',
  },
  eventsList: {
    paddingHorizontal: Layout.Spacing.margin,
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
  focusNoteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: Layout.Spacing.margin,
    marginTop: Layout.Spacing.md,
    padding: Layout.Spacing.md,
    borderRadius: Layout.BorderRadius.lg,
    backgroundColor: Colors.surfaceContainerLow,
  },
  focusNoteLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  focusIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  focusNoteTitle: {
    ...Typography.labelMd,
    color: Colors.onSurface,
    fontWeight: '700',
  },
  focusNoteSub: {
    ...Typography.bodySm,
    color: Colors.secondary,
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
