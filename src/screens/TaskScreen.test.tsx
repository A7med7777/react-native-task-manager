import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { LayoutAnimation } from 'react-native';
import { UNDO_TIMEOUT_MS } from '../constants';
import { Task } from '../domain/task';
import { PALETTES } from '../theme/palettes';
import { TaskScreen } from './TaskScreen';
import { pinPlatformOS } from '../testing/pinPlatformOS';

const task = (id: string, overrides: Partial<Task> = {}): Task => ({
  id,
  title: `Task ${id}`,
  completed: false,
  createdAt: 0,
  ...overrides,
});

async function renderScreen(initialTasks: Task[] = []) {
  const onTasksChange = jest.fn();
  await render(
    <TaskScreen
      initialTasks={initialTasks}
      onTasksChange={onTasksChange}
      palette={PALETTES.light}
      colorScheme="light"
      onToggleTheme={jest.fn()}
    />,
  );
  return { onTasksChange };
}

const visibleTitles = () =>
  screen.getAllByRole('checkbox').map((box) => box.props.accessibilityLabel.replace(/^Complete "|"$/g, ''));

async function addTask(title: string) {
  await fireEvent.changeText(screen.getByLabelText('New task title'), title);
  await fireEvent.press(screen.getByRole('button', { name: 'Add task' }));
}

describe('TaskScreen adding', () => {
  it('shows added tasks in display order with an updated counter, and reports them', async () => {
    const { onTasksChange } = await renderScreen([task('dated', { title: 'Dated', dueDate: '2026-12-20' })]);

    await addTask('Fresh');

    expect(visibleTitles()).toEqual(['Dated', 'Fresh']);
    expect(screen.getByText('0 of 2 done')).toBeOnTheScreen();
    const savedTasks: Task[] = onTasksChange.mock.lastCall[0];
    expect(savedTasks.map((saved) => saved.title)).toEqual(['Dated', 'Fresh']);
  });
});

describe('TaskScreen completing', () => {
  it('moves a completed task to the bottom and counts it, and can reopen it', async () => {
    await renderScreen([task('a', { title: 'Alpha', createdAt: 2 }), task('b', { title: 'Beta', createdAt: 1 })]);

    await fireEvent.press(screen.getByRole('checkbox', { name: 'Complete "Alpha"' }));
    expect(visibleTitles()).toEqual(['Beta', 'Alpha']);
    expect(screen.getByText('1 of 2 done')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('checkbox', { name: 'Complete "Alpha"' }));
    expect(screen.getByRole('checkbox', { name: 'Complete "Alpha"' })).not.toBeChecked();
    expect(screen.getByText('0 of 2 done')).toBeOnTheScreen();
  });
});

describe('TaskScreen editing', () => {
  pinPlatformOS('android');

  it('renames a task inline and keeps the old title when the edit is blank', async () => {
    const { onTasksChange } = await renderScreen([task('a', { title: 'Alpha' })]);

    await fireEvent.press(screen.getByRole('button', { name: 'Edit "Alpha"' }));
    await fireEvent.changeText(screen.getByLabelText('Task title'), 'Alpha prime');
    await fireEvent(screen.getByLabelText('Task title'), 'submitEditing');
    expect(visibleTitles()).toEqual(['Alpha prime']);
    expect(onTasksChange.mock.lastCall[0][0].title).toBe('Alpha prime');

    await fireEvent.press(screen.getByRole('button', { name: 'Edit "Alpha prime"' }));
    await fireEvent.changeText(screen.getByLabelText('Task title'), '  ');
    await fireEvent(screen.getByLabelText('Task title'), 'submitEditing');
    expect(visibleTitles()).toEqual(['Alpha prime']);
  });

  it('reschedules a task, re-sorting it by its new due date', async () => {
    await renderScreen([
      task('a', { title: 'Alpha', dueDate: '2026-12-20' }),
      task('b', { title: 'Beta', dueDate: '2026-12-25' }),
    ]);

    await fireEvent.press(screen.getByRole('button', { name: 'Due 2026-12-25, change due date' }));
    await fireEvent(screen.getByTestId('native-date-picker'), 'valueChange', {}, new Date(2026, 11, 18));

    expect(visibleTitles()).toEqual(['Beta', 'Alpha']);
  });
});

describe('TaskScreen rescheduling on iOS', () => {
  pinPlatformOS('ios');

  // iOS crashes when a layout animation runs in the same commit that removes the date sheet's Modal.
  it('saves a new due date without a layout animation', async () => {
    const configureNext = jest.spyOn(LayoutAnimation, 'configureNext');
    await renderScreen([
      task('a', { title: 'Alpha', dueDate: '2026-12-20' }),
      task('b', { title: 'Beta', dueDate: '2026-12-25' }),
    ]);

    await fireEvent.press(screen.getByRole('button', { name: 'Due 2026-12-25, change due date' }));
    await fireEvent(screen.getByTestId('native-date-picker'), 'valueChange', {}, new Date(2026, 11, 18));
    await fireEvent.press(screen.getByRole('button', { name: 'Save due date' }));

    expect(visibleTitles()).toEqual(['Beta', 'Alpha']);
    expect(configureNext).not.toHaveBeenCalled();
    configureNext.mockRestore();
  });
});

describe('TaskScreen delete and undo', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  const deleteTask = (title: string) => fireEvent.press(screen.getByRole('button', { name: `Delete "${title}"` }));
  const undo = () => fireEvent.press(screen.getByRole('button', { name: 'Undo delete' }));

  it('removes the task at once and offers undo, which restores it', async () => {
    await renderScreen([task('a', { title: 'Alpha', createdAt: 2 }), task('b', { title: 'Beta', createdAt: 1 })]);

    await deleteTask('Alpha');
    expect(visibleTitles()).toEqual(['Beta']);
    expect(screen.getByText('Deleted "Alpha"')).toBeOnTheScreen();

    await undo();
    expect(visibleTitles()).toEqual(['Alpha', 'Beta']);
    expect(screen.queryByRole('button', { name: 'Undo delete' })).not.toBeOnTheScreen();
  });

  it('after a second delete, the snackbar and undo cover only the latest task', async () => {
    await renderScreen([task('a', { title: 'Alpha' }), task('b', { title: 'Beta' })]);

    await deleteTask('Alpha');
    await deleteTask('Beta');
    expect(screen.queryByText('Deleted "Alpha"')).not.toBeOnTheScreen();
    expect(screen.getByText('Deleted "Beta"')).toBeOnTheScreen();

    await undo();
    expect(visibleTitles()).toEqual(['Beta']);
  });

  it('hides the snackbar once the undo window has passed', async () => {
    await renderScreen([task('a', { title: 'Alpha' })]);

    await deleteTask('Alpha');
    await act(async () => jest.advanceTimersByTime(UNDO_TIMEOUT_MS));

    expect(screen.queryByRole('button', { name: 'Undo delete' })).not.toBeOnTheScreen();
    expect(screen.getByText('No tasks yet. Add one above.')).toBeOnTheScreen();
  });
});

describe('TaskScreen filters', () => {
  it('starts on All and narrows the list to the chosen filter', async () => {
    await renderScreen([task('a', { title: 'Open' }), task('b', { title: 'Finished', completed: true })]);
    expect(screen.getByRole('tab', { name: 'Show all tasks' })).toBeSelected();

    await fireEvent.press(screen.getByRole('tab', { name: 'Show done tasks' }));
    expect(visibleTitles()).toEqual(['Finished']);

    await fireEvent.press(screen.getByRole('tab', { name: 'Show active tasks' }));
    expect(visibleTitles()).toEqual(['Open']);
  });

  it('shows the filter empty message when nothing matches', async () => {
    await renderScreen([task('a', { title: 'Open' })]);
    await fireEvent.press(screen.getByRole('tab', { name: 'Show done tasks' }));
    expect(screen.getByText('No completed tasks yet.')).toBeOnTheScreen();
  });
});

describe('TaskScreen overdue at midnight', () => {
  afterEach(() => jest.useRealTimers());

  it('highlights a task due today as overdue once the day rolls over', async () => {
    jest.useFakeTimers({ now: new Date(2026, 11, 16, 23, 59, 59) });
    await renderScreen([task('a', { title: 'Alpha', dueDate: '2026-12-16' })]);
    expect(screen.getByText('Due 2026-12-16')).toBeOnTheScreen();

    await act(async () => jest.advanceTimersByTime(2_000));

    expect(screen.getByText('Overdue 2026-12-16')).toBeOnTheScreen();
  });
});
