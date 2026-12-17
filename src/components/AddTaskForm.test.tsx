import { fireEvent, render, screen } from '@testing-library/react-native';
import { PALETTES } from '../theme/palettes';
import { AddTaskForm } from './AddTaskForm';
import { pinPlatformOS } from '../testing/pinPlatformOS';

async function renderForm() {
  const onAdd = jest.fn();
  await render(<AddTaskForm palette={PALETTES.light} onAdd={onAdd} />);
  return {
    onAdd,
    input: screen.getByLabelText('New task title'),
    addButton: screen.getByRole('button', { name: 'Add task' }),
  };
}

describe('AddTaskForm', () => {
  pinPlatformOS('android');

  it('disables Add while the title is empty', async () => {
    const { addButton } = await renderForm();
    expect(addButton).toBeDisabled();
  });

  it('keeps Add disabled for a whitespace-only title', async () => {
    const { input, addButton } = await renderForm();
    await fireEvent.changeText(input, '   ');
    expect(addButton).toBeDisabled();
  });

  it('adds the trimmed title without a due date and clears the input', async () => {
    const { onAdd, input, addButton } = await renderForm();
    await fireEvent.changeText(input, '  Buy milk ');
    await fireEvent.press(addButton);
    expect(onAdd).toHaveBeenCalledWith('Buy milk', undefined);
    expect(input).toHaveDisplayValue('');
  });

  it('adds with a due date picked beforehand, then resets the date', async () => {
    const { onAdd, input, addButton } = await renderForm();
    await fireEvent.changeText(input, 'Pay rent');
    await fireEvent.press(screen.getByRole('button', { name: 'Set due date' }));
    await fireEvent(screen.getByTestId('native-date-picker'), 'valueChange', {}, new Date(2026, 11, 31));

    expect(screen.queryByTestId('native-date-picker')).not.toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Due 2026-12-31, change due date' })).toBeOnTheScreen();

    await fireEvent.press(addButton);
    expect(onAdd).toHaveBeenCalledWith('Pay rent', '2026-12-31');
    expect(screen.getByRole('button', { name: 'Set due date' })).toBeOnTheScreen();
  });
});
