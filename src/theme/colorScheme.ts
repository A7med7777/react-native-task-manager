export type ColorScheme = 'light' | 'dark';
export type ThemeOverride = ColorScheme | 'system';

const OPPOSITE_SCHEME: Record<ColorScheme, ColorScheme> = { light: 'dark', dark: 'light' };

export function resolveColorScheme(
  override: ThemeOverride,
  systemScheme: string | null | undefined,
): ColorScheme {
  if (override !== 'system') {
    return override;
  }
  return systemScheme === 'dark' ? 'dark' : 'light';
}

export function toggledOverride(shown: ColorScheme): ThemeOverride {
  return OPPOSITE_SCHEME[shown];
}
