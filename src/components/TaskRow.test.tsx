import { fireEvent, render, screen } from '@testing-library/react-native';
import { Task } from '../domain/task';
import { PALETTES } from '../theme/palettes';
import { TaskRow } from './TaskRow';

const TODAY = '2026-12-16';
const palette = PALETTES.light;

async function renderRow(overrides: Partial<Task> = {}) {
  const task: Task = { id: 't1', title: 'Water plants', completed: false, createdAt: 0, ...overrides };
  const handlers = {
    onToggle: jest.fn(),
    onRename: jest.fn(),
    onDueDateChange: jest.fn(),
    onDelete: jest.fn(),
  };
  await render(<TaskRow task={task} today={TODAY} palette={palette} {...handlers} />);
  return handlers;
}

describe('TaskRow checkbox', () => {
  it('is an unchecked checkbox for an incomplete task', async () => {
    await renderRow();
    expect(screen.getByRole('checkbox', { name: 'Complete "Water plants"' })).not.toBeChecked();
  });

  it('is checked for a completed task', async () => {
    await renderRow({ completed: true });
    expect(screen.getByRole('checkbox', { name: 'Complete "Water plants"' })).toBeChecked();
  });

  it('toggles the task when pressed', async () => {
    const { onToggle } = await renderRow();
    await fireEvent.press(screen.getByRole('checkbox'));
    expect(onToggle).toHaveBeenCalledWith('t1');
  });
});

describe('TaskRow completed styling', () => {
  it('shows a checkmark and a struck-through, dimmed title when completed', async () => {
    await renderRow({ completed: true });
    expect(screen.getByText('✓')).toBeOnTheScreen();
    expect(screen.getByText('Water plants')).toHaveStyle({
      textDecorationLine: 'line-through',
      color: palette.mutedText,
    });
  });

  it('shows a plain title and no checkmark when incomplete', async () => {
    await renderRow();
    expect(screen.queryByText('✓')).not.toBeOnTheScreen();
    expect(screen.getByText('Water plants')).not.toHaveStyle({ textDecorationLine: 'line-through' });
  });
});
