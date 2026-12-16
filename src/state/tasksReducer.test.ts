import { Task } from '../domain/task';
import { initTasksState, tasksReducer, TasksState } from './tasksReducer';

const makeTask = (id: string, overrides: Partial<Task> = {}): Task => ({
  id,
  title: `Task ${id}`,
  completed: false,
  createdAt: 0,
  ...overrides,
});

const stateWith = (...tasks: Task[]): TasksState => initTasksState(tasks);

describe('initTasksState', () => {
  it('starts from the given tasks, the All filter and nothing to undo', () => {
    const tasks = [makeTask('a')];
    expect(initTasksState(tasks)).toEqual({ tasks, filter: 'all', lastDeleted: undefined });
  });
});

describe('added', () => {
  it('appends the task', () => {
    const next = tasksReducer(stateWith(makeTask('a')), { type: 'added', task: makeTask('b') });
    expect(next.tasks.map((task) => task.id)).toEqual(['a', 'b']);
  });
});

describe('toggled', () => {
  it('marks an incomplete task complete', () => {
    const next = tasksReducer(stateWith(makeTask('a')), { type: 'toggled', id: 'a' });
    expect(next.tasks[0].completed).toBe(true);
  });

  it('marks a completed task incomplete again', () => {
    const state = stateWith(makeTask('a', { completed: true }));
    const next = tasksReducer(state, { type: 'toggled', id: 'a' });
    expect(next.tasks[0].completed).toBe(false);
  });

  it('leaves other tasks untouched', () => {
    const other = makeTask('b');
    const next = tasksReducer(stateWith(makeTask('a'), other), { type: 'toggled', id: 'a' });
    expect(next.tasks[1]).toBe(other);
  });
});

describe('renamed', () => {
  it('replaces the title with the trimmed new one', () => {
    const next = tasksReducer(stateWith(makeTask('a')), {
      type: 'renamed',
      id: 'a',
      title: '  Call the bank ',
    });
    expect(next.tasks[0].title).toBe('Call the bank');
  });

  it.each(['', '   '])('keeps the previous title when the new one is blank (%j)', (blank) => {
    const state = stateWith(makeTask('a', { title: 'Original' }));
    const next = tasksReducer(state, { type: 'renamed', id: 'a', title: blank });
    expect(next).toBe(state);
  });
});
