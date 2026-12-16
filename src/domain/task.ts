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
