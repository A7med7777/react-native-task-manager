import { Task } from '../domain/task';
import { countCompleted, filterTasks, sortTasks } from './selectors';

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

describe('sortTasks', () => {
  const dueLater = makeTask('due-later', { dueDate: '2026-12-20', createdAt: 5 });
  const dueSooner = makeTask('due-sooner', { dueDate: '2026-12-18', createdAt: 1 });
  const undatedOld = makeTask('undated-old', { createdAt: 2 });
  const undatedNew = makeTask('undated-new', { createdAt: 9 });
  const completed = makeTask('completed', { completed: true, dueDate: '2026-12-01', createdAt: 10 });

  it('orders dated (soonest first), then undated (newest first), then completed', () => {
    const shuffled = [completed, undatedOld, dueLater, undatedNew, dueSooner];
    expect(ids(sortTasks(shuffled))).toEqual([
      'due-sooner',
      'due-later',
      'undated-new',
      'undated-old',
      'completed',
    ]);
  });

  it('puts completed tasks after incomplete ones, newest first', () => {
    const olderDone = makeTask('older-done', { completed: true, createdAt: 1 });
    const newerDone = makeTask('newer-done', { completed: true, createdAt: 2 });
    expect(ids(sortTasks([olderDone, newerDone, undatedOld]))).toEqual([
      'undated-old',
      'newer-done',
      'older-done',
    ]);
  });

  it('does not reorder the stored list', () => {
    const stored = [undatedOld, dueSooner];
    sortTasks(stored);
    expect(ids(stored)).toEqual(['undated-old', 'due-sooner']);
  });
});

describe('countCompleted', () => {
  it('is zero for an empty list', () => {
    expect(countCompleted([])).toBe(0);
  });

  it('counts only completed tasks', () => {
    const tasks = [makeTask('a', { completed: true }), makeTask('b'), makeTask('c', { completed: true })];
    expect(countCompleted(tasks)).toBe(2);
  });
});
