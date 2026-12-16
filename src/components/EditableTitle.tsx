import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput } from 'react-native';
import { MIN_TAP_TARGET } from '../constants';
import { Palette } from '../theme/palettes';

interface EditableTitleProps {
  title: string;
  completed: boolean;
  palette: Palette;
  onSave: (title: string) => void;
}

/** A task title that turns into a text field when tapped and saves on submit or blur. */
export function EditableTitle({ title, completed, palette, onSave }: EditableTitleProps) {
  const [draftTitle, setDraftTitle] = useState<string>();

  const save = () => {
    if (draftTitle !== undefined) {
      onSave(draftTitle);
    }
    setDraftTitle(undefined);
  };

  if (draftTitle !== undefined) {
    return (
      <TextInput
        accessibilityLabel="Task title"
        autoFocus
        value={draftTitle}
        onChangeText={setDraftTitle}
        onSubmitEditing={save}
        onBlur={save}
        style={[styles.title, styles.input, { color: palette.text, borderColor: palette.primary }]}
      />
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Edit "${title}"`}
      onPress={() => setDraftTitle(title)}
      style={({ pressed }) => [styles.button, pressed && { backgroundColor: palette.pressed }]}
    >
      <Text
        style={[
          styles.title,
          { color: palette.text },
          completed && [styles.completed, { color: palette.mutedText }],
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: MIN_TAP_TARGET, justifyContent: 'center', borderRadius: 6 },
  title: { fontSize: 16 },
  input: { minHeight: MIN_TAP_TARGET, borderBottomWidth: 2, paddingVertical: 0 },
  completed: { textDecorationLine: 'line-through' },
});
