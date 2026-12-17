import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MIN_TAP_TARGET } from '../constants';
import { ColorScheme } from '../theme/colorScheme';
import { Palette } from '../theme/palettes';

interface HeaderProps {
  palette: Palette;
  doneCount: number;
  totalCount: number;
  colorScheme: ColorScheme;
  onToggleTheme: () => void;
}

const THEME_ICONS: Record<ColorScheme, string> = { light: '☾', dark: '☀' };

export function Header({ palette, doneCount, totalCount, colorScheme, onToggleTheme }: HeaderProps) {
  return (
    <View style={styles.header}>
      <View>
        <Text accessibilityRole="header" style={[styles.title, { color: palette.text }]}>
          Tasks
        </Text>
        <Text style={[styles.counter, { color: palette.mutedText }]}>
          {`${doneCount} of ${totalCount} done`}
        </Text>
      </View>
      <Pressable
        accessibilityRole="switch"
        accessibilityLabel="Dark mode"
        accessibilityState={{ checked: colorScheme === 'dark' }}
        onPress={onToggleTheme}
        style={({ pressed }) => [
          styles.themeToggle,
          { borderColor: palette.border },
          pressed && { backgroundColor: palette.pressed },
        ]}
      >
        <Text style={[styles.themeIcon, { color: palette.text }]}>{THEME_ICONS[colorScheme]}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 28, fontWeight: '800' },
  counter: { fontSize: 14, marginTop: 2 },
  themeToggle: {
    width: MIN_TAP_TARGET,
    height: MIN_TAP_TARGET,
    borderRadius: MIN_TAP_TARGET / 2,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeIcon: { fontSize: 20 },
});
