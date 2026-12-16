import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CalendarEvent, CreateEventInput, UpdateEventInput } from '../types/event';
import { Task, CreateTaskInput, UpdateTaskInput } from '../types/task';
import { JournalEntry, CreateJournalInput, UpdateJournalInput } from '../types/journal';
import * as eventService from '../services/eventService';
import * as taskService from '../services/taskService';
import * as journalService from '../services/journalService';
import { useAuth } from './AuthContext';
import { getTodayLocalDateString } from '../utils/date';

interface DataContextType {
  events: CalendarEvent[];
  tasks: Task[];
  journalEntries: JournalEntry[];
  selectedDate: string; // YYYY-MM-DD
  setSelectedDate: (date: string) => void;
  isLoading: boolean;
  refreshData: () => Promise<void>;

  // Event Actions
  addEvent: (input: Omit<CreateEventInput, 'userId'>) => Promise<CalendarEvent>;
  editEvent: (id: string, input: UpdateEventInput) => Promise<void>;
  removeEvent: (id: string) => Promise<void>;

  // Task Actions
  addTask: (input: Omit<CreateTaskInput, 'userId'>) => Promise<Task>;
  editTask: (id: string, input: UpdateTaskInput) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  removeTask: (id: string) => Promise<void>;

  // Journal Actions
  addJournalEntry: (input: Omit<CreateJournalInput, 'userId'>) => Promise<JournalEntry>;
  editJournalEntry: (id: string, input: UpdateJournalInput) => Promise<void>;
  removeJournalEntry: (id: string) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayLocalDateString());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const refreshData = useCallback(async () => {
    if (!user) {
      setEvents([]);
      setTasks([]);
      setJournalEntries([]);
      return;
    }

    setIsLoading(true);
    try {
      const [userEvents, userTasks, userJournal] = await Promise.all([
        eventService.getEventsForUser(user.id),
        taskService.getTasksForUser(user.id),
        journalService.getJournalEntriesForUser(user.id),
      ]);

      setEvents(userEvents);
      setTasks(userTasks);
      setJournalEntries(userJournal);
    } catch (err) {
      console.error('Error refreshing data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Event Handlers
  const addEvent = async (input: Omit<CreateEventInput, 'userId'>) => {
    if (!user) throw new Error('User not logged in');
    const created = await eventService.createEvent({ ...input, userId: user.id });
    setEvents(prev => [...prev, created].sort((a, b) => a.startTime.localeCompare(b.startTime)));
    return created;
  };

  const editEvent = async (id: string, input: UpdateEventInput) => {
    await eventService.updateEvent(id, input);
    setEvents(prev => prev.map(ev => ev.id === id ? { ...ev, ...input } : ev));
  };

  const removeEvent = async (id: string) => {
    await eventService.deleteEvent(id);
    setEvents(prev => prev.filter(ev => ev.id !== id));
  };

  // Task Handlers
  const addTask = async (input: Omit<CreateTaskInput, 'userId'>) => {
    if (!user) throw new Error('User not logged in');
    const created = await taskService.createTask({ ...input, userId: user.id });
    setTasks(prev => [created, ...prev]);
    return created;
  };

  const editTask = async (id: string, input: UpdateTaskInput) => {
    await taskService.updateTask(id, input);
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...input } : t));
  };

  const toggleTask = async (id: string) => {
    const target = tasks.find(t => t.id === id);
    if (!target) return;
    const newStatus = !target.completed;
    await taskService.toggleTaskCompleted(id, newStatus);
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: newStatus } : t));
  };

  const removeTask = async (id: string) => {
    await taskService.deleteTask(id);
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  // Journal Handlers
  const addJournalEntry = async (input: Omit<CreateJournalInput, 'userId'>) => {
    if (!user) throw new Error('User not logged in');
    const created = await journalService.createJournalEntry({ ...input, userId: user.id });
    setJournalEntries(prev => [created, ...prev]);
    return created;
  };

  const editJournalEntry = async (id: string, input: UpdateJournalInput) => {
    await journalService.updateJournalEntry(id, input);
    setJournalEntries(prev => prev.map(j => j.id === id ? { ...j, ...input } : j));
  };

  const removeJournalEntry = async (id: string) => {
    await journalService.deleteJournalEntry(id);
    setJournalEntries(prev => prev.filter(j => j.id !== id));
  };

  return (
    <DataContext.Provider
      value={{
        events,
        tasks,
        journalEntries,
        selectedDate,
        setSelectedDate,
        isLoading,
        refreshData,
        addEvent,
        editEvent,
        removeEvent,
        addTask,
        editTask,
        toggleTask,
        removeTask,
        addJournalEntry,
        editJournalEntry,
        removeJournalEntry,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
