import { fireEvent, render, screen } from '@testing-library/react-native';
import { Task } from '../domain/task';
import { PALETTES } from '../theme/palettes';
import { TaskRow } from './TaskRow';
import { pinPlatformOS } from '../testing/pinPlatformOS';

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

describe('TaskRow inline edit', () => {
  const startEditing = () => fireEvent.press(screen.getByRole('button', { name: 'Edit "Water plants"' }));

  it('turns the title into a text field holding the current title', async () => {
    await renderRow();
    await startEditing();
    expect(screen.getByLabelText('Task title')).toHaveDisplayValue('Water plants');
  });

  it('saves on submit and leaves edit mode', async () => {
    const { onRename } = await renderRow();
    await startEditing();
    await fireEvent.changeText(screen.getByLabelText('Task title'), 'Water the plants');
    await fireEvent(screen.getByLabelText('Task title'), 'submitEditing');
    expect(onRename).toHaveBeenCalledWith('t1', 'Water the plants');
    expect(screen.queryByLabelText('Task title')).not.toBeOnTheScreen();
  });

  it('saves on blur', async () => {
    const { onRename } = await renderRow();
    await startEditing();
    await fireEvent.changeText(screen.getByLabelText('Task title'), 'Repot cactus');
    await fireEvent(screen.getByLabelText('Task title'), 'blur');
    expect(onRename).toHaveBeenCalledWith('t1', 'Repot cactus');
  });

  it('shows the previous title again after saving a blank one', async () => {
    await renderRow();
    await startEditing();
    await fireEvent.changeText(screen.getByLabelText('Task title'), '   ');
    await fireEvent(screen.getByLabelText('Task title'), 'submitEditing');
    expect(screen.getByText('Water plants')).toBeOnTheScreen();
  });
});

describe('TaskRow delete', () => {
  it('deletes the task when the delete button is pressed', async () => {
    const { onDelete } = await renderRow();
    await fireEvent.press(screen.getByRole('button', { name: 'Delete "Water plants"' }));
    expect(onDelete).toHaveBeenCalledWith('t1');
  });
});

describe('TaskRow due date', () => {
  pinPlatformOS('android');

  it('changes the due date through the picker', async () => {
    const { onDueDateChange } = await renderRow({ dueDate: '2026-12-20' });
    await fireEvent.press(screen.getByRole('button', { name: 'Due 2026-12-20, change due date' }));
    await fireEvent(screen.getByTestId('native-date-picker'), 'valueChange', {}, new Date(2026, 11, 22));
    expect(onDueDateChange).toHaveBeenCalledWith('t1', '2026-12-22');
  });

  it('clears the due date through the picker', async () => {
    const { onDueDateChange } = await renderRow({ dueDate: '2026-12-20' });
    await fireEvent.press(screen.getByRole('button', { name: 'Due 2026-12-20, change due date' }));
    await fireEvent(screen.getByTestId('native-date-picker'), 'neutralButtonPress');
    expect(onDueDateChange).toHaveBeenCalledWith('t1', undefined);
  });
});

describe('TaskRow overdue highlight', () => {
  it('shows an incomplete task due yesterday in red, flagged as overdue', async () => {
    await renderRow({ dueDate: '2026-12-15' });
    expect(screen.getByText('Overdue 2026-12-15')).toHaveStyle({ color: palette.danger });
    expect(screen.getByRole('button', { name: 'Overdue 2026-12-15, change due date' })).toBeOnTheScreen();
  });

  it('does not highlight a task due today', async () => {
    await renderRow({ dueDate: TODAY });
    expect(screen.getByText(`Due ${TODAY}`)).not.toHaveStyle({ color: palette.danger });
  });

  it('does not highlight a completed task past its due date', async () => {
    await renderRow({ dueDate: '2026-12-15', completed: true });
    expect(screen.getByText('Due 2026-12-15')).not.toHaveStyle({ color: palette.danger });
  });
});
