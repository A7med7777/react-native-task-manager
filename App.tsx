import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { initialWindowMetrics, SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { STORAGE_KEYS } from './src/constants';
import { Task } from './src/domain/task';
import { TaskScreen } from './src/screens/TaskScreen';
import { usePersistentState } from './src/storage/usePersistentState';
import { resolveColorScheme, ThemeOverride, toggledOverride } from './src/theme/colorScheme';
import { PALETTES } from './src/theme/palettes';

const NO_TASKS: Task[] = [];
const FOLLOW_SYSTEM: ThemeOverride = 'system';

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <TaskManager />
    </SafeAreaProvider>
  );
}

function TaskManager() {
  const { top: topInset } = useSafeAreaInsets();
  const themeOverride = usePersistentState(STORAGE_KEYS.themeOverride, FOLLOW_SYSTEM, AsyncStorage);
  const colorScheme = resolveColorScheme(themeOverride.value, useColorScheme());
  const palette = PALETTES[colorScheme];
  const storedTasks = usePersistentState(STORAGE_KEYS.tasks, NO_TASKS, AsyncStorage);

  return (
    <View testID="app-root" style={[styles.root, { backgroundColor: palette.background, paddingTop: topInset }]}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      {storedTasks.loadError ? (
        <Text accessibilityRole="alert" style={[styles.loadError, { color: palette.danger }]}>
          Couldn't load your tasks. Your saved data was not changed.
        </Text>
      ) : storedTasks.isLoaded ? (
        <TaskScreen
          initialTasks={storedTasks.value}
          onTasksChange={storedTasks.setValue}
          palette={palette}
          colorScheme={colorScheme}
          onToggleTheme={() => themeOverride.setValue(toggledOverride(colorScheme))}
        />
      ) : (
        <ActivityIndicator accessibilityLabel="Loading tasks" color={palette.primary} style={styles.centered} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  centered: { flex: 1 },
  loadError: { margin: 24, fontSize: 16, textAlign: 'center' },
});
