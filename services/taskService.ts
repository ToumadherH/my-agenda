import { getDatabase } from './db';
import { Task, CreateTaskInput, UpdateTaskInput } from '../types/task';

interface TaskRow {
  id: string;
  userId: string;
  title: string;
  date: string;
  dueTime: string | null;
  priority: string;
  category: string;
  completed: number;
  createdAt: string;
}

function mapRowToTask(row: TaskRow): Task {
  return {
    id: row.id,
    userId: row.userId,
    title: row.title,
    date: row.date,
    dueTime: row.dueTime || undefined,
    priority: row.priority as Task['priority'],
    category: row.category as Task['category'],
    completed: Boolean(row.completed),
    createdAt: row.createdAt,
  };
}

export async function getTasksForUser(userId: string): Promise<Task[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<TaskRow>(
    'SELECT * FROM tasks WHERE userId = ? ORDER BY completed ASC, date ASC, createdAt DESC',
    [userId]
  );
  return rows.map(mapRowToTask);
}

export async function getTasksForUserAndDate(userId: string, date: string): Promise<Task[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<TaskRow>(
    'SELECT * FROM tasks WHERE userId = ? AND date = ? ORDER BY completed ASC, createdAt DESC',
    [userId, date]
  );
  return rows.map(mapRowToTask);
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  const db = await getDatabase();
  const id = 'task_' + Date.now();
  const now = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO tasks (id, userId, title, date, dueTime, priority, category, completed, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.userId,
      input.title,
      input.date,
      input.dueTime || null,
      input.priority,
      input.category,
      input.completed ? 1 : 0,
      now,
    ]
  );

  return {
    id,
    ...input,
    createdAt: now,
  };
}

export async function updateTask(id: string, input: UpdateTaskInput): Promise<void> {
  const db = await getDatabase();
  const fields: string[] = [];
  const values: any[] = [];

  if (input.title !== undefined) { fields.push('title = ?'); values.push(input.title); }
  if (input.date !== undefined) { fields.push('date = ?'); values.push(input.date); }
  if (input.dueTime !== undefined) { fields.push('dueTime = ?'); values.push(input.dueTime); }
  if (input.priority !== undefined) { fields.push('priority = ?'); values.push(input.priority); }
  if (input.category !== undefined) { fields.push('category = ?'); values.push(input.category); }
  if (input.completed !== undefined) { fields.push('completed = ?'); values.push(input.completed ? 1 : 0); }

  if (fields.length > 0) {
    values.push(id);
    await db.runAsync(`UPDATE tasks SET ${fields.join(', ')} WHERE id = ?`, values);
  }
}

export async function toggleTaskCompleted(id: string, completed: boolean): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('UPDATE tasks SET completed = ? WHERE id = ?', [completed ? 1 : 0, id]);
}

export async function deleteTask(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM tasks WHERE id = ?', [id]);
}
