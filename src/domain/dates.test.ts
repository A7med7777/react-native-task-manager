import { msUntilNextLocalMidnight, parseLocalDate, toLocalDateString } from './dates';

describe('toLocalDateString', () => {
  it('formats a date as zero-padded YYYY-MM-DD', () => {
    expect(toLocalDateString(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('uses the local calendar day, not the UTC one', () => {
    const lateEveningLocal = new Date(2026, 11, 16, 23, 30);
    expect(toLocalDateString(lateEveningLocal)).toBe('2026-12-16');
  });
});

describe('parseLocalDate', () => {
  it('returns local midnight of the given calendar day', () => {
    const parsed = parseLocalDate('2026-03-09');
    expect([parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), parsed.getHours()])
      .toEqual([2026, 2, 9, 0]);
  });

  it('round-trips with toLocalDateString', () => {
    expect(toLocalDateString(parseLocalDate('2026-12-31'))).toBe('2026-12-31');
  });
});

describe('msUntilNextLocalMidnight', () => {
  const HOUR_MS = 60 * 60 * 1000;

  it('counts down to the coming local midnight', () => {
    expect(msUntilNextLocalMidnight(new Date(2026, 11, 16, 23, 59, 59))).toBe(1_000);
  });

  it('is a full day when called exactly at midnight', () => {
    expect(msUntilNextLocalMidnight(new Date(2026, 11, 16))).toBe(24 * HOUR_MS);
  });

  it('follows the local calendar across daylight-saving changes', () => {
    expect(msUntilNextLocalMidnight(new Date(2026, 2, 8))).toBe(23 * HOUR_MS);
    expect(msUntilNextLocalMidnight(new Date(2026, 10, 1))).toBe(25 * HOUR_MS);
  });
});
