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

describe('dueDateChanged', () => {
  it('sets a due date', () => {
    const next = tasksReducer(stateWith(makeTask('a')), {
      type: 'dueDateChanged',
      id: 'a',
      dueDate: '2026-12-20',
    });
    expect(next.tasks[0].dueDate).toBe('2026-12-20');
  });

  it('clears the due date', () => {
    const state = stateWith(makeTask('a', { dueDate: '2026-12-20' }));
    const next = tasksReducer(state, { type: 'dueDateChanged', id: 'a', dueDate: undefined });
    expect(next.tasks[0].dueDate).toBeUndefined();
  });
});

describe('deleted', () => {
  it('removes the task and remembers it with its position', () => {
    const deletedTask = makeTask('b');
    const state = stateWith(makeTask('a'), deletedTask, makeTask('c'));
    const next = tasksReducer(state, { type: 'deleted', id: 'b' });
    expect(next.tasks.map((task) => task.id)).toEqual(['a', 'c']);
    expect(next.lastDeleted).toEqual({ task: deletedTask, index: 1 });
  });

  it('replaces the remembered task on a second delete', () => {
    const state = stateWith(makeTask('a'), makeTask('b'));
    const afterFirst = tasksReducer(state, { type: 'deleted', id: 'a' });
    const afterSecond = tasksReducer(afterFirst, { type: 'deleted', id: 'b' });
    expect(afterSecond.lastDeleted?.task.id).toBe('b');
  });

  it('ignores an unknown id', () => {
    const state = stateWith(makeTask('a'));
    expect(tasksReducer(state, { type: 'deleted', id: 'missing' })).toBe(state);
  });
});

describe('undoDeleted', () => {
  it('restores the deleted task unchanged at its original position', () => {
    const deletedTask = makeTask('b', { completed: true, dueDate: '2026-12-20', createdAt: 42 });
    const state = stateWith(makeTask('a'), deletedTask, makeTask('c'));
    const deleted = tasksReducer(state, { type: 'deleted', id: 'b' });
    const restored = tasksReducer(deleted, { type: 'undoDeleted' });
    expect(restored.tasks).toEqual(state.tasks);
    expect(restored.lastDeleted).toBeUndefined();
  });

  it('after two deletes, restores only the most recent one', () => {
    const state = stateWith(makeTask('a'), makeTask('b'));
    const afterFirst = tasksReducer(state, { type: 'deleted', id: 'a' });
    const afterSecond = tasksReducer(afterFirst, { type: 'deleted', id: 'b' });
    const restored = tasksReducer(afterSecond, { type: 'undoDeleted' });
    expect(restored.tasks.map((task) => task.id)).toEqual(['b']);
  });

  it('does nothing when there is nothing to undo', () => {
    const state = stateWith(makeTask('a'));
    expect(tasksReducer(state, { type: 'undoDeleted' })).toBe(state);
  });
});

describe('undoExpired', () => {
  it('forgets the deleted task so it can no longer be restored', () => {
    const deleted = tasksReducer(stateWith(makeTask('a')), { type: 'deleted', id: 'a' });
    const expired = tasksReducer(deleted, { type: 'undoExpired' });
    expect(expired.lastDeleted).toBeUndefined();
    expect(tasksReducer(expired, { type: 'undoDeleted' }).tasks).toEqual([]);
  });
});

describe('filterChanged', () => {
  it('selects the given filter', () => {
    const next = tasksReducer(stateWith(), { type: 'filterChanged', filter: 'done' });
    expect(next.filter).toBe('done');
  });
});
