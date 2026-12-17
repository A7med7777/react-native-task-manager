export interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: number;
  /** Local calendar date, "YYYY-MM-DD". */
  dueDate?: string;
}

export function isOverdue(task: Task, today: string): boolean {
  return !task.completed && task.dueDate !== undefined && task.dueDate < today;
}

export interface NewTaskInput {
  title: string;
  dueDate?: string;
  id: string;
  now: number;
}

export function createTask({ title, dueDate, id, now }: NewTaskInput): Task {
  const trimmedTitle = title.trim();
  if (trimmedTitle === '') {
    throw new Error('Task title must not be blank');
  }
  return { id, title: trimmedTitle, completed: false, createdAt: now, dueDate };
}
