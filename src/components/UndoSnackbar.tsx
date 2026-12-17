import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MIN_TAP_TARGET, PRESSED_OPACITY, UNDO_TIMEOUT_MS } from '../constants';
import { Palette } from '../theme/palettes';

interface UndoSnackbarProps {
  palette: Palette;
  taskTitle: string;
  onUndo: () => void;
  onExpire: () => void;
}

/**
 * Offers undo for UNDO_TIMEOUT_MS after mounting. Give it a `key` per deleted task so a
 * new delete remounts it and restarts the window.
 */
export function UndoSnackbar({ palette, taskTitle, onUndo, onExpire }: UndoSnackbarProps) {
  useEffect(() => {
    const timer = setTimeout(onExpire, UNDO_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [onExpire]);

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.snackbar, { backgroundColor: palette.snackbar }]}
    >
      <Text numberOfLines={1} style={[styles.message, { color: palette.onSnackbar }]}>
        {`Deleted "${taskTitle}"`}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Undo delete"
        onPress={onUndo}
        style={({ pressed }) => [styles.undoButton, pressed && { opacity: PRESSED_OPACITY }]}
      >
        <Text style={[styles.undoLabel, { color: palette.primary }]}>UNDO</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  snackbar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    paddingLeft: 16,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  message: { flex: 1, fontSize: 15 },
  undoButton: {
    minHeight: MIN_TAP_TARGET,
    minWidth: MIN_TAP_TARGET,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  undoLabel: { fontSize: 15, fontWeight: '800' },
});
