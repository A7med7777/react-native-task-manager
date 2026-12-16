import { fireEvent, render, screen } from '@testing-library/react-native';
import { Palette, PALETTES } from '../theme/palettes';
import { DueDatePicker } from './DueDatePicker';
import { pinPlatformOS } from '../testing/pinPlatformOS';

async function renderPicker(dueDate?: string, palette: Palette = PALETTES.light) {
  const onChange = jest.fn();
  const onClose = jest.fn();
  await render(<DueDatePicker palette={palette} dueDate={dueDate} onChange={onChange} onClose={onClose} />);
  return { onChange, onClose, picker: screen.getByTestId('native-date-picker') };
}

describe('DueDatePicker on Android', () => {
  pinPlatformOS('android');

  it('reports a picked date as a local YYYY-MM-DD string and closes', async () => {
    const { onChange, onClose, picker } = await renderPicker();
    await fireEvent(picker, 'valueChange', { nativeEvent: {} }, new Date(2026, 11, 24, 23, 30));
    expect(onChange).toHaveBeenCalledWith('2026-12-24');
    expect(onClose).toHaveBeenCalled();
  });

  it('opens on the current due date', async () => {
    const { picker } = await renderPicker('2026-03-09');
    expect(picker.props.value).toEqual(new Date(2026, 2, 9));
  });

  it('offers a Clear button that removes the due date', async () => {
    const { onChange, onClose, picker } = await renderPicker('2026-03-09');
    expect(picker.props.neutralButton).toEqual({ label: 'Clear' });
    await fireEvent(picker, 'neutralButtonPress');
    expect(onChange).toHaveBeenCalledWith(undefined);
    expect(onClose).toHaveBeenCalled();
  });

  it('closes without a change when dismissed', async () => {
    const { onChange, onClose, picker } = await renderPicker('2026-03-09');
    await fireEvent(picker, 'dismiss');
    expect(onChange).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });
});

describe('DueDatePicker on iOS', () => {
  pinPlatformOS('ios');

  it('stays open without saving while the user scrolls through dates', async () => {
    const { onChange, onClose, picker } = await renderPicker('2026-03-09');
    await fireEvent(picker, 'valueChange', { nativeEvent: {} }, new Date(2026, 2, 12));
    expect(onChange).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('saves the last date the user scrolled to when they tap Done', async () => {
    const { onChange, onClose, picker } = await renderPicker('2026-03-09');
    await fireEvent(picker, 'valueChange', { nativeEvent: {} }, new Date(2026, 2, 12));
    await fireEvent(picker, 'valueChange', { nativeEvent: {} }, new Date(2026, 2, 15));
    await fireEvent.press(screen.getByRole('button', { name: 'Save due date' }));
    expect(onChange).toHaveBeenCalledWith('2026-03-15');
    expect(onClose).toHaveBeenCalled();
  });

  it('removes the due date when the user taps Clear', async () => {
    const { onChange, onClose } = await renderPicker('2026-03-09');
    await fireEvent.press(screen.getByRole('button', { name: 'Clear due date' }));
    expect(onChange).toHaveBeenCalledWith(undefined);
    expect(onClose).toHaveBeenCalled();
  });

  it('closes without a change when the user taps Cancel', async () => {
    const { onChange, onClose } = await renderPicker('2026-03-09');
    await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));
    expect(onChange).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });

  it("shows an inline calendar in the app's color scheme", async () => {
    const { picker } = await renderPicker('2026-03-09', PALETTES.dark);
    expect(picker.props.display).toBe('inline');
    expect(picker.props.themeVariant).toBe('dark');
    expect(screen.getByText('Done')).toHaveStyle({ color: PALETTES.dark.primary });
  });
});
