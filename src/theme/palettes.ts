import { ColorScheme } from './colorScheme';

export interface Palette {
  colorScheme: ColorScheme;
  background: string;
  surface: string;
  border: string;
  text: string;
  mutedText: string;
  primary: string;
  onPrimary: string;
  danger: string;
  pressed: string;
  snackbar: string;
  onSnackbar: string;
}

export const PALETTES: Record<ColorScheme, Palette> = {
  light: {
    colorScheme: 'light',
    background: '#F4F5F7',
    surface: '#FFFFFF',
    border: '#D9DCE1',
    text: '#1B1D21',
    mutedText: '#7A808A',
    primary: '#3D5AFE',
    onPrimary: '#FFFFFF',
    danger: '#D32F2F',
    pressed: '#E8EAF0',
    snackbar: '#2B2E33',
    onSnackbar: '#FFFFFF',
  },
  dark: {
    colorScheme: 'dark',
    background: '#121316',
    surface: '#1E2025',
    border: '#33363D',
    text: '#ECEDEF',
    mutedText: '#8D929B',
    primary: '#8C9EFF',
    onPrimary: '#0B0D12',
    danger: '#FF6B6B',
    pressed: '#2A2D33',
    snackbar: '#ECEDEF',
    onSnackbar: '#1B1D21',
  },
};
