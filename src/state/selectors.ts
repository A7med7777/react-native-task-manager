import { TaskFilter } from '../domain/filter';
import { Task } from '../domain/task';

const FILTER_PREDICATES: Record<TaskFilter, (task: Task) => boolean> = {
  all: () => true,
  active: (task) => !task.completed,
  done: (task) => task.completed,
};

export function filterTasks(tasks: Task[], filter: TaskFilter): Task[] {
  return tasks.filter(FILTER_PREDICATES[filter]);
}
