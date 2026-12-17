import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { DISABLED_OPACITY, MIN_TAP_TARGET, PRESSED_OPACITY } from '../constants';
import { Palette } from '../theme/palettes';
import { DueDateField } from './DueDateField';

interface AddTaskFormProps {
  palette: Palette;
  onAdd: (title: string, dueDate: string | undefined) => void;
}

export function AddTaskForm({ palette, onAdd }: AddTaskFormProps) {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState<string>();
  const isTitleBlank = title.trim() === '';

  const submit = () => {
    onAdd(title.trim(), dueDate);
    setTitle('');
    setDueDate(undefined);
  };

  const addButtonOpacity = (pressed: boolean) =>
    isTitleBlank ? DISABLED_OPACITY : pressed ? PRESSED_OPACITY : 1;

  return (
    <View style={styles.form}>
      <View style={styles.row}>
        <TextInput
          accessibilityLabel="New task title"
          placeholder="What needs doing?"
          placeholderTextColor={palette.mutedText}
          value={title}
          onChangeText={setTitle}
          style={[
            styles.input,
            { color: palette.text, backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add task"
          disabled={isTitleBlank}
          onPress={submit}
          style={({ pressed }) => [
            styles.addButton,
            { backgroundColor: palette.primary, opacity: addButtonOpacity(pressed) },
          ]}
        >
          <Text style={[styles.addLabel, { color: palette.onPrimary }]}>Add</Text>
        </Pressable>
      </View>
      <DueDateField palette={palette} dueDate={dueDate} onChange={setDueDate} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 4 },
  row: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1,
    minHeight: MIN_TAP_TARGET,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  addButton: {
    minHeight: MIN_TAP_TARGET,
    minWidth: MIN_TAP_TARGET,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addLabel: { fontSize: 16, fontWeight: '600' },
});
