import { toLocalDateString } from './dates';

describe('toLocalDateString', () => {
  it('formats a date as zero-padded YYYY-MM-DD', () => {
    expect(toLocalDateString(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('uses the local calendar day, not the UTC one', () => {
    const lateEveningLocal = new Date(2026, 11, 16, 23, 30);
    expect(toLocalDateString(lateEveningLocal)).toBe('2026-12-16');
  });
});
