import { fireEvent, render, screen } from '@testing-library/react-native';
import { PALETTES } from '../theme/palettes';
import { FilterBar } from './FilterBar';

describe('FilterBar', () => {
  it('offers All, Active and Done with the current one selected', async () => {
    await render(<FilterBar palette={PALETTES.light} selected="active" onSelect={jest.fn()} />);
    expect(screen.getAllByRole('tab').map((tab) => tab.props.accessibilityLabel)).toEqual([
      'Show all tasks',
      'Show active tasks',
      'Show done tasks',
    ]);
    expect(screen.getByRole('tab', { name: 'Show active tasks' })).toBeSelected();
    expect(screen.getByRole('tab', { name: 'Show all tasks' })).not.toBeSelected();
  });

  it('selects a filter when pressed', async () => {
    const onSelect = jest.fn();
    await render(<FilterBar palette={PALETTES.light} selected="all" onSelect={onSelect} />);
    await fireEvent.press(screen.getByRole('tab', { name: 'Show done tasks' }));
    expect(onSelect).toHaveBeenCalledWith('done');
  });
});
