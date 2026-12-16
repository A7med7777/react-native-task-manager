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
