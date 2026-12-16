export type TaskPriority = 'High' | 'Medium' | 'Low';
export type TaskCategory = 'Design' | 'Personal' | 'Work' | 'General';

export interface Task {
  id: string;
  userId: string;
  title: string;
  date: string; // ISO Date YYYY-MM-DD
  dueTime?: string; // e.g. "04:30 PM" or "Self-paced"
  priority: TaskPriority;
  category: TaskCategory;
  completed: boolean;
  createdAt: string;
}

export type CreateTaskInput = Omit<Task, 'id' | 'createdAt'>;
export type UpdateTaskInput = Partial<CreateTaskInput>;
