import { getDatabase } from './db';
import { User, UserPreferences } from '../types/user';

interface UserRow {
  id: string;
  name: string;
  email: string;
  password?: string;
  avatarUrl: string;
  isProSubscriber: number;
  notifications: number;
  calendarSync: number;
  theme: string;
  createdAt: string;
}

function mapRowToUser(row: UserRow): User {
  const nameParts = row.name.trim().split(' ');
  const initials = nameParts.length > 1
    ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
    : (row.name.slice(0, 2)).toUpperCase();

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    avatarInitials: initials,
    avatarUrl: row.avatarUrl || undefined,
    isProSubscriber: Boolean(row.isProSubscriber),
    preferences: {
      notifications: Boolean(row.notifications),
      calendarSync: Boolean(row.calendarSync),
      theme: row.theme || 'Baby-Pink',
    },
    createdAt: row.createdAt,
  };
}

export async function getUserById(id: string): Promise<User | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<UserRow>('SELECT * FROM users WHERE id = ?', [id]);
  return row ? mapRowToUser(row) : null;
}

export async function getUserByEmail(email: string): Promise<(User & { passwordHash: string }) | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<UserRow & { password: string }>('SELECT * FROM users WHERE LOWER(email) = LOWER(?)', [email]);
  if (!row) return null;
  return {
    ...mapRowToUser(row),
    passwordHash: row.password,
  };
}

export async function createUser(name: string, email: string, password: string): Promise<User> {
  const db = await getDatabase();
  const id = 'user_' + Date.now();
  const now = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO users (id, name, email, password, avatarUrl, isProSubscriber, notifications, calendarSync, theme, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, name, email.trim().toLowerCase(), password, '', 1, 1, 1, 'Baby-Pink', now]
  );

  return {
    id,
    name,
    email: email.trim().toLowerCase(),
    avatarInitials: name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase(),
    isProSubscriber: true,
    preferences: {
      notifications: true,
      calendarSync: true,
      theme: 'Baby-Pink',
    },
    createdAt: now,
  };
}

export async function updateUserProfile(id: string, name: string, email: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'UPDATE users SET name = ?, email = ? WHERE id = ?',
    [name, email.trim().toLowerCase(), id]
  );
}

export async function updateUserPassword(id: string, newPassword: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('UPDATE users SET password = ? WHERE id = ?', [newPassword, id]);
}

export async function updateUserPreferences(id: string, prefs: Partial<UserPreferences>): Promise<void> {
  const db = await getDatabase();
  const updates: string[] = [];
  const values: any[] = [];

  if (prefs.notifications !== undefined) {
    updates.push('notifications = ?');
    values.push(prefs.notifications ? 1 : 0);
  }
  if (prefs.calendarSync !== undefined) {
    updates.push('calendarSync = ?');
    values.push(prefs.calendarSync ? 1 : 0);
  }
  if (prefs.theme !== undefined) {
    updates.push('theme = ?');
    values.push(prefs.theme);
  }

  if (updates.length > 0) {
    values.push(id);
    await db.runAsync(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, values);
  }
}
