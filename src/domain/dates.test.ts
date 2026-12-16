import { parseLocalDate, toLocalDateString } from './dates';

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
