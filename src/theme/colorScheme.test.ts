import { resolveColorScheme, toggledOverride } from './colorScheme';

describe('resolveColorScheme', () => {
  it('follows the system scheme when there is no override', () => {
    expect(resolveColorScheme('system', 'dark')).toBe('dark');
    expect(resolveColorScheme('system', 'light')).toBe('light');
  });

  it('falls back to light when the system reports no scheme', () => {
    expect(resolveColorScheme('system', null)).toBe('light');
    expect(resolveColorScheme('system', undefined)).toBe('light');
  });

  it('lets an override win over the system scheme', () => {
    expect(resolveColorScheme('light', 'dark')).toBe('light');
    expect(resolveColorScheme('dark', 'light')).toBe('dark');
  });
});

describe('toggledOverride', () => {
  it('overrides to the opposite of the scheme currently shown', () => {
    expect(toggledOverride('light')).toBe('dark');
    expect(toggledOverride('dark')).toBe('light');
  });
});
