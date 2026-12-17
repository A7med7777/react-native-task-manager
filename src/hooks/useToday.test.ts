import { act, renderHook } from '@testing-library/react-native';
import { useToday } from './useToday';

const DAY_MS = 24 * 60 * 60 * 1000;

describe('useToday', () => {
  beforeEach(() => jest.useFakeTimers({ now: new Date(2026, 11, 16, 23, 59, 59) }));
  afterEach(() => jest.useRealTimers());

  it('returns the local date and moves to the next one at each midnight', async () => {
    const { result } = await renderHook(() => useToday());
    expect(result.current).toBe('2026-12-16');

    await act(async () => jest.advanceTimersByTime(1_000));
    expect(result.current).toBe('2026-12-17');

    await act(async () => jest.advanceTimersByTime(DAY_MS));
    expect(result.current).toBe('2026-12-18');
  });

  it('stops its midnight timer when unmounted', async () => {
    const setTimeoutSpy = jest.spyOn(globalThis, 'setTimeout');
    const clearTimeoutSpy = jest.spyOn(globalThis, 'clearTimeout');
    const { unmount } = await renderHook(() => useToday());
    const midnightTimerIndex = setTimeoutSpy.mock.calls.findIndex(([, delay]) => delay === 1_000);
    expect(midnightTimerIndex).not.toBe(-1);
    const midnightTimer = setTimeoutSpy.mock.results[midnightTimerIndex].value;

    await unmount();

    expect(clearTimeoutSpy).toHaveBeenCalledWith(midnightTimer);
  });
});
