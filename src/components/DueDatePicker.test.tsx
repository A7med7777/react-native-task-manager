import { fireEvent, render, screen } from '@testing-library/react-native';
import { DueDatePicker } from './DueDatePicker';
import { pinPlatformOS } from '../testing/pinPlatformOS';

async function renderPicker(dueDate?: string) {
  const onChange = jest.fn();
  const onClose = jest.fn();
  await render(<DueDatePicker dueDate={dueDate} onChange={onChange} onClose={onClose} />);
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
