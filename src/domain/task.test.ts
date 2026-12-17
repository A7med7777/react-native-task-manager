import { createTask, isOverdue, Task } from './task';

const TODAY = '2026-12-16';

const taskDue = (dueDate: string | undefined, completed = false): Task => ({
  id: 'task-1',
  title: 'Write report',
  completed,
  createdAt: 0,
  dueDate,
});

describe('isOverdue', () => {
  it('is true for an incomplete task due yesterday', () => {
    expect(isOverdue(taskDue('2026-12-15'), TODAY)).toBe(true);
  });

  it('is false for a task due today', () => {
    expect(isOverdue(taskDue(TODAY), TODAY)).toBe(false);
  });

  it('is false for a task due tomorrow', () => {
    expect(isOverdue(taskDue('2026-12-17'), TODAY)).toBe(false);
  });

  it('is false for a completed task past its due date', () => {
    expect(isOverdue(taskDue('2026-12-15', true), TODAY)).toBe(false);
  });

  it('is false for a task without a due date', () => {
    expect(isOverdue(taskDue(undefined), TODAY)).toBe(false);
  });
});

describe('createTask', () => {
  const identity = { id: 'abc', now: 1_000 };

  it('trims the title and starts incomplete', () => {
    expect(createTask({ title: '  Buy milk  ', ...identity })).toEqual({
      id: 'abc',
      title: 'Buy milk',
      completed: false,
      createdAt: 1_000,
      dueDate: undefined,
    });
  });

  it('keeps an optional due date', () => {
    expect(createTask({ title: 'Pay rent', dueDate: '2026-12-31', ...identity }).dueDate)
      .toBe('2026-12-31');
  });

  it.each(['', '   ', '\n\t'])('rejects a blank title %j', (blank) => {
    expect(() => createTask({ title: blank, ...identity })).toThrow('Task title must not be blank');
  });
});
