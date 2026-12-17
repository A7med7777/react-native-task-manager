import { render, screen } from '@testing-library/react-native';
import { Task } from '../domain/task';
import { PALETTES } from '../theme/palettes';
import { TaskList } from './TaskList';

const handlers = {
  onToggle: jest.fn(),
  onRename: jest.fn(),
  onDueDateChange: jest.fn(),
  onDelete: jest.fn(),
};

const renderList = (tasks: Task[], filter: 'all' | 'active' | 'done' = 'all') =>
  render(<TaskList tasks={tasks} filter={filter} today="2026-12-16" palette={PALETTES.light} {...handlers} />);

describe('TaskList', () => {
  it('renders a row per task in the given order', async () => {
    await renderList([
      { id: 'b', title: 'Second', completed: false, createdAt: 0 },
      { id: 'a', title: 'First', completed: false, createdAt: 0 },
    ]);
    expect(screen.getAllByRole('checkbox').map((box) => box.props.accessibilityLabel)).toEqual([
      'Complete "Second"',
      'Complete "First"',
    ]);
  });

  it.each([
    ['all', 'No tasks yet. Add one above.'],
    ['active', 'Nothing left to do.'],
    ['done', 'No completed tasks yet.'],
  ] as const)('shows an empty message for the %s filter', async (filter, message) => {
    await renderList([], filter);
    expect(screen.getByText(message)).toBeOnTheScreen();
  });
});
