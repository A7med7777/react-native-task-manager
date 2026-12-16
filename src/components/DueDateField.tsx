import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { MIN_TAP_TARGET } from '../constants';
import { Palette } from '../theme/palettes';
import { DueDatePicker } from './DueDatePicker';

interface DueDateFieldProps {
  palette: Palette;
  dueDate?: string;
  onChange: (dueDate: string | undefined) => void;
}

/** A tappable due-date label that opens the picker to set, change or clear the date. */
export function DueDateField({ palette, dueDate, onChange }: DueDateFieldProps) {
  const [isPicking, setIsPicking] = useState(false);
  const hasDueDate = dueDate !== undefined;
  const textColor = hasDueDate ? palette.primary : palette.mutedText;

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={hasDueDate ? `Due ${dueDate}, change due date` : 'Set due date'}
        onPress={() => setIsPicking(true)}
        style={({ pressed }) => [styles.button, pressed && { backgroundColor: palette.pressed }]}
      >
        <Text style={[styles.label, { color: textColor }]}>
          {hasDueDate ? `Due ${dueDate}` : '+ Due date'}
        </Text>
      </Pressable>
      {isPicking && (
        <DueDatePicker dueDate={dueDate} onChange={onChange} onClose={() => setIsPicking(false)} />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'flex-start',
    minHeight: MIN_TAP_TARGET,
    justifyContent: 'center',
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  label: { fontSize: 13 },
});
