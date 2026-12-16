import { Task } from '../domain/task';
import { filterTasks } from './selectors';

const makeTask = (id: string, overrides: Partial<Task> = {}): Task => ({
  id,
  title: `Task ${id}`,
  completed: false,
  createdAt: 0,
  ...overrides,
});

const ids = (tasks: Task[]) => tasks.map((task) => task.id);

describe('filterTasks', () => {
  const tasks = [makeTask('open'), makeTask('done', { completed: true })];

  it('All keeps every task', () => {
    expect(ids(filterTasks(tasks, 'all'))).toEqual(['open', 'done']);
  });

  it('Active keeps only incomplete tasks', () => {
    expect(ids(filterTasks(tasks, 'active'))).toEqual(['open']);
  });

  it('Done keeps only completed tasks', () => {
    expect(ids(filterTasks(tasks, 'done'))).toEqual(['done']);
  });
});
