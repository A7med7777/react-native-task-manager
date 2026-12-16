import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { UNDO_TIMEOUT_MS } from '../constants';
import { PALETTES } from '../theme/palettes';
import { UndoSnackbar } from './UndoSnackbar';

async function renderSnackbar() {
  const onUndo = jest.fn();
  const onExpire = jest.fn();
  const view = await render(
    <UndoSnackbar palette={PALETTES.light} taskTitle="Water plants" onUndo={onUndo} onExpire={onExpire} />,
  );
  return { onUndo, onExpire, unmount: view.unmount };
}

describe('UndoSnackbar', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('names the deleted task and undoes the delete on press', async () => {
    const { onUndo } = await renderSnackbar();
    expect(screen.getByText('Deleted "Water plants"')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Undo delete' }));
    expect(onUndo).toHaveBeenCalled();
  });

  it('expires once the undo window has passed, not before', async () => {
    const { onExpire } = await renderSnackbar();
    await act(async () => jest.advanceTimersByTime(UNDO_TIMEOUT_MS - 1));
    expect(onExpire).not.toHaveBeenCalled();
    await act(async () => jest.advanceTimersByTime(1));
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it('does not expire after it has been dismissed', async () => {
    const { onExpire, unmount } = await renderSnackbar();
    await unmount();
    await act(async () => jest.advanceTimersByTime(UNDO_TIMEOUT_MS));
    expect(onExpire).not.toHaveBeenCalled();
  });
});
