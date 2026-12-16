import { getDatabase } from './db';
import { CalendarEvent, CreateEventInput, UpdateEventInput } from '../types/event';

interface EventRow {
  id: string;
  userId: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  category: string;
  description: string | null;
  location: string | null;
  createdAt: string;
}

function mapRowToEvent(row: EventRow): CalendarEvent {
  return {
    id: row.id,
    userId: row.userId,
    title: row.title,
    date: row.date,
    startTime: row.startTime,
    endTime: row.endTime,
    category: row.category as CalendarEvent['category'],
    description: row.description || undefined,
    location: row.location || undefined,
    createdAt: row.createdAt,
  };
}

export async function getEventsForUser(userId: string): Promise<CalendarEvent[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<EventRow>(
    'SELECT * FROM events WHERE userId = ? ORDER BY date ASC, startTime ASC',
    [userId]
  );
  return rows.map(mapRowToEvent);
}

export async function getEventsForUserAndDate(userId: string, date: string): Promise<CalendarEvent[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<EventRow>(
    'SELECT * FROM events WHERE userId = ? AND date = ? ORDER BY startTime ASC',
    [userId, date]
  );
  return rows.map(mapRowToEvent);
}

export async function createEvent(input: CreateEventInput): Promise<CalendarEvent> {
  const db = await getDatabase();
  const id = 'event_' + Date.now();
  const now = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO events (id, userId, title, date, startTime, endTime, category, description, location, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.userId,
      input.title,
      input.date,
      input.startTime,
      input.endTime,
      input.category,
      input.description || null,
      input.location || null,
      now,
    ]
  );

  return {
    id,
    ...input,
    createdAt: now,
  };
}

export async function updateEvent(id: string, input: UpdateEventInput): Promise<void> {
  const db = await getDatabase();
  const fields: string[] = [];
  const values: any[] = [];

  if (input.title !== undefined) { fields.push('title = ?'); values.push(input.title); }
  if (input.date !== undefined) { fields.push('date = ?'); values.push(input.date); }
  if (input.startTime !== undefined) { fields.push('startTime = ?'); values.push(input.startTime); }
  if (input.endTime !== undefined) { fields.push('endTime = ?'); values.push(input.endTime); }
  if (input.category !== undefined) { fields.push('category = ?'); values.push(input.category); }
  if (input.description !== undefined) { fields.push('description = ?'); values.push(input.description); }
  if (input.location !== undefined) { fields.push('location = ?'); values.push(input.location); }

  if (fields.length > 0) {
    values.push(id);
    await db.runAsync(`UPDATE events SET ${fields.join(', ')} WHERE id = ?`, values);
  }
}

export async function deleteEvent(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM events WHERE id = ?', [id]);
}
