import * as SQLite from 'expo-sqlite';
import { formatLocalDate } from '../utils/date';

let dbInstance: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!dbInstance) {
    dbInstance = await SQLite.openDatabaseAsync('myagenda.db');
    await initDatabase(dbInstance);
  }
  return dbInstance;
}

async function initDatabase(db: SQLite.SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      avatarUrl TEXT,
      isProSubscriber INTEGER DEFAULT 1,
      notifications INTEGER DEFAULT 1,
      calendarSync INTEGER DEFAULT 1,
      theme TEXT DEFAULT 'Baby-Pink',
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      startTime TEXT NOT NULL,
      endTime TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      location TEXT,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      dueTime TEXT,
      priority TEXT NOT NULL,
      category TEXT NOT NULL,
      completed INTEGER DEFAULT 0,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS journal_entries (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      mood TEXT NOT NULL,
      readTime TEXT NOT NULL,
      date TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );
  `);

  // Check if default user exists, if not seed initial Stitch mock data
  const userCountResult = await db.getFirstAsync<{ count: number }>('SELECT count(*) as count FROM users');
  if (userCountResult && userCountResult.count === 0) {
    await seedInitialData(db);
  }
}

async function seedInitialData(db: SQLite.SQLiteDatabase) {
  const defaultUserId = 'user_sarah_1';
  const now = new Date();
  const todayIso = formatLocalDate(now); // Local date YYYY-MM-DD
  
  // 1. Insert Default User (Sarah Jenkins from Stitch UI)
  await db.runAsync(
    `INSERT INTO users (id, name, email, password, avatarUrl, isProSubscriber, notifications, calendarSync, theme, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      defaultUserId,
      'Sarah Jenkins',
      'sarah.jenkins@example.com',
      'password123',
      '',
      1,
      1,
      1,
      'Baby-Pink',
      now.toISOString(),
    ]
  );

  // 2. Insert Events matching Stitch reference
  await db.runAsync(
    `INSERT INTO events (id, userId, title, date, startTime, endTime, category, description, location, createdAt)
     VALUES 
     (?, ?, ?, ?, ?, ?, ?, ?, ?, ?),
     (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      'event_1',
      defaultUserId,
      'Strategy Review & Team Sync',
      todayIso,
      '09:30 AM',
      '10:30 AM',
      'Work',
      'Review mobile UI mockups and Q4 sprint priorities',
      'Video Call · Google Meet',
      now.toISOString(),

      'event_2',
      defaultUserId,
      'Design Critique with Emma',
      todayIso,
      '02:00 PM',
      '03:00 PM',
      'Design',
      'Review mobile UI mockups and design system tokens',
      'Studio Delta',
      now.toISOString(),
    ]
  );

  // 3. Insert Tasks matching Stitch reference (2 completed, 2 pending for today)
  await db.runAsync(
    `INSERT INTO tasks (id, userId, title, date, dueTime, priority, category, completed, createdAt)
     VALUES 
     (?, ?, ?, ?, ?, ?, ?, ?, ?),
     (?, ?, ?, ?, ?, ?, ?, ?, ?),
     (?, ?, ?, ?, ?, ?, ?, ?, ?),
     (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      'task_1',
      defaultUserId,
      'Review wireframes for client sign-off',
      todayIso,
      '11:00 AM',
      'Medium',
      'Design',
      1, // Completed
      now.toISOString(),

      'task_2',
      defaultUserId,
      'Order studio art supplies',
      todayIso,
      'Self-paced',
      'Low',
      'Personal',
      1, // Completed
      now.toISOString(),

      'task_3',
      defaultUserId,
      'Draft weekly journal reflections',
      todayIso,
      '04:30 PM',
      'High',
      'Personal',
      0, // Pending
      now.toISOString(),

      'task_4',
      defaultUserId,
      'Schedule dentist checkup',
      todayIso,
      '05:00 PM',
      'Medium',
      'Personal',
      0, // Pending
      now.toISOString(),
    ]
  );

  // 4. Insert Journal Entries matching Stitch reference
  await db.runAsync(
    `INSERT INTO journal_entries (id, userId, title, content, mood, readTime, date, createdAt)
     VALUES 
     (?, ?, ?, ?, ?, ?, ?, ?),
     (?, ?, ?, ?, ?, ?, ?, ?),
     (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      'journal_1',
      defaultUserId,
      'A Quiet Wednesday Morning',
      'Woke up early and watched the sunrise with warm tea. Managed to map out all project priorities before emails started coming in. Feeling grounded and clear-headed.',
      'Calm',
      '3 min read',
      todayIso,
      now.toISOString(),

      'journal_2',
      defaultUserId,
      'Reflections on Creative Flow',
      'Had an energizing design session today with the product team. It feels wonderful when alignment happens naturally after weeks of iteration.',
      'Grateful',
      '2 min read',
      todayIso,
      new Date(now.getTime() - 86400000).toISOString(),

      'journal_3',
      defaultUserId,
      'Weekend Reset and Reading',
      'Finished reading two chapters on mindful architecture. Made homemade soup and took a long walk around the reservoir before sundown.',
      'Happy',
      '1 min read',
      todayIso,
      new Date(now.getTime() - 172800000).toISOString(),
    ]
  );
}
