export type EventCategory = 'Work' | 'Personal' | 'Meeting' | 'Design';

export interface CalendarEvent {
  id: string;
  userId: string;
  title: string;
  date: string; // ISO Date YYYY-MM-DD
  startTime: string; // e.g., "09:30 AM"
  endTime: string; // e.g., "10:30 AM"
  category: EventCategory;
  description?: string;
  location?: string;
  createdAt: string;
}

export type CreateEventInput = Omit<CalendarEvent, 'id' | 'createdAt'>;
export type UpdateEventInput = Partial<CreateEventInput>;
