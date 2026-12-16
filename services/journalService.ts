import { getDatabase } from './db';
import { JournalEntry, CreateJournalInput, UpdateJournalInput, JournalMood } from '../types/journal';

interface JournalRow {
  id: string;
  userId: string;
  title: string;
  content: string;
  mood: string;
  readTime: string;
  date: string;
  createdAt: string;
}

function calculateReadTime(text: string): string {
  const words = text.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

function mapRowToJournal(row: JournalRow): JournalEntry {
  return {
    id: row.id,
    userId: row.userId,
    title: row.title,
    content: row.content,
    mood: row.mood as JournalMood,
    readTime: row.readTime,
    date: row.date,
    createdAt: row.createdAt,
  };
}

export async function getJournalEntriesForUser(userId: string, moodFilter?: string): Promise<JournalEntry[]> {
  const db = await getDatabase();
  let query = 'SELECT * FROM journal_entries WHERE userId = ?';
  const params: any[] = [userId];

  if (moodFilter && moodFilter.toLowerCase() !== 'all') {
    query += ' AND LOWER(mood) = LOWER(?)';
    params.push(moodFilter);
  }

  query += ' ORDER BY createdAt DESC';

  const rows = await db.getAllAsync<JournalRow>(query, params);
  return rows.map(mapRowToJournal);
}

export async function createJournalEntry(input: CreateJournalInput): Promise<JournalEntry> {
  const db = await getDatabase();
  const id = 'journal_' + Date.now();
  const now = new Date().toISOString();
  const readTime = calculateReadTime(input.content);

  await db.runAsync(
    `INSERT INTO journal_entries (id, userId, title, content, mood, readTime, date, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.userId,
      input.title || 'Untitled Reflection',
      input.content,
      input.mood,
      readTime,
      input.date,
      now,
    ]
  );

  return {
    id,
    userId: input.userId,
    title: input.title || 'Untitled Reflection',
    content: input.content,
    mood: input.mood,
    readTime,
    date: input.date,
    createdAt: now,
  };
}

export async function updateJournalEntry(id: string, input: UpdateJournalInput): Promise<void> {
  const db = await getDatabase();
  const fields: string[] = [];
  const values: any[] = [];

  if (input.title !== undefined) { fields.push('title = ?'); values.push(input.title); }
  if (input.content !== undefined) {
    fields.push('content = ?');
    values.push(input.content);
    fields.push('readTime = ?');
    values.push(calculateReadTime(input.content));
  }
  if (input.mood !== undefined) { fields.push('mood = ?'); values.push(input.mood); }
  if (input.date !== undefined) { fields.push('date = ?'); values.push(input.date); }

  if (fields.length > 0) {
    values.push(id);
    await db.runAsync(`UPDATE journal_entries SET ${fields.join(', ')} WHERE id = ?`, values);
  }
}

export async function deleteJournalEntry(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM journal_entries WHERE id = ?', [id]);
}
