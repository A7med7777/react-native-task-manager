import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { UNDO_TIMEOUT_MS } from '../constants';
import { Task } from '../domain/task';
import { PALETTES } from '../theme/palettes';
import { TaskScreen } from './TaskScreen';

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
