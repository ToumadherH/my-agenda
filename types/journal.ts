export type JournalMood = 'Calm' | 'Happy' | 'Grateful' | 'Excited' | 'Tired' | 'Sad';

export interface JournalEntry {
  id: string;
  userId: string;
  title: string;
  content: string;
  mood: JournalMood;
  readTime: string; // e.g. "2 min read"
  date: string; // ISO date or formatted
  createdAt: string; // ISO string
}

export type CreateJournalInput = Omit<JournalEntry, 'id' | 'createdAt' | 'readTime'>;
export type UpdateJournalInput = Partial<CreateJournalInput>;
