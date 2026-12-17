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

const enum SortGroup {
  DatedIncomplete,
  UndatedIncomplete,
  Completed,
}

function sortGroupOf(task: Task): SortGroup {
  if (task.completed) {
    return SortGroup.Completed;
  }
  return task.dueDate === undefined ? SortGroup.UndatedIncomplete : SortGroup.DatedIncomplete;
}

const bySoonestDueDate = (a: Task, b: Task) => (a.dueDate ?? '').localeCompare(b.dueDate ?? '');
const byNewest = (a: Task, b: Task) => b.createdAt - a.createdAt;

function compareForDisplay(a: Task, b: Task): number {
  const groupA = sortGroupOf(a);
  const groupOrder = groupA - sortGroupOf(b);
  if (groupOrder !== 0) {
    return groupOrder;
  }
  const dueDateOrder = groupA === SortGroup.DatedIncomplete ? bySoonestDueDate(a, b) : 0;
  return dueDateOrder !== 0 ? dueDateOrder : byNewest(a, b);
}

/** Display order only: returns a new array and never reorders stored tasks. */
export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort(compareForDisplay);
}

export function countCompleted(tasks: Task[]): number {
  return filterTasks(tasks, 'done').length;
}
