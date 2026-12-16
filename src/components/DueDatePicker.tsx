import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { MIN_TAP_TARGET } from '../constants';
import { parseLocalDate, toLocalDateString } from '../domain/dates';
import { Palette } from '../theme/palettes';

interface DueDatePickerProps {
  palette: Palette;
  dueDate?: string;
  onChange: (dueDate: string | undefined) => void;
  onClose: () => void;
}

const CLEAR_BUTTON = { label: 'Clear' };

/**
 * Bridges the native Date picker to the app's "YYYY-MM-DD" due-date strings. Android shows
 * a dialog that answers once; iOS shows an inline calendar the user confirms in a sheet.
 * The parent unmounts the picker via onClose once the user responds.
 */
export function DueDatePicker(props: DueDatePickerProps) {
  return Platform.OS === 'ios' ? <DueDateSheet {...props} /> : <DueDateDialog {...props} />;
}

const initialDate = (dueDate?: string) => (dueDate === undefined ? new Date() : parseLocalDate(dueDate));

/** Closes the picker, then reports the user's answer. */
function respond({ onClose, onChange }: DueDatePickerProps, nextDueDate: string | undefined) {
  onClose();
  onChange(nextDueDate);
}

function DueDateDialog(props: DueDatePickerProps) {
  const closeWith = (nextDueDate: string | undefined) => respond(props, nextDueDate);

  return (
    <DateTimePicker
      mode="date"
      value={initialDate(props.dueDate)}
      neutralButton={CLEAR_BUTTON}
      onValueChange={(_event, date) => closeWith(toLocalDateString(date))}
      onNeutralButtonPress={() => closeWith(undefined)}
      onDismiss={props.onClose}
    />
  );
}

function DueDateSheet(props: DueDatePickerProps) {
  const { palette, dueDate, onClose } = props;
  const [pendingDate, setPendingDate] = useState(() => initialDate(dueDate));
  const closeWith = (nextDueDate: string | undefined) => respond(props, nextDueDate);

  return (
    <Modal transparent animationType="slide">
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: palette.surface }]}>
          <View style={styles.actions}>
            <SheetButton palette={palette} label="Cancel" accessibilityLabel="Cancel" onPress={onClose} />
            <View style={styles.spacer} />
            <SheetButton palette={palette} label="Clear" accessibilityLabel="Clear due date" onPress={() => closeWith(undefined)} />
            <SheetButton
              palette={palette}
              label="Done"
              accessibilityLabel="Save due date"
              onPress={() => closeWith(toLocalDateString(pendingDate))}
            />
          </View>
          <DateTimePicker
            mode="date"
            display="inline"
            themeVariant={palette.colorScheme}
            accentColor={palette.primary}
            value={pendingDate}
            onValueChange={(_event, date) => setPendingDate(date)}
          />
        </View>
      </View>
    </Modal>
  );
}

interface SheetButtonProps {
  palette: Palette;
  label: string;
  accessibilityLabel: string;
  onPress: () => void;
}

function SheetButton({ palette, label, accessibilityLabel, onPress }: SheetButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && { backgroundColor: palette.pressed }]}
    >
      <Text style={[styles.buttonLabel, { color: palette.primary }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0, 0, 0, 0.4)' },
  sheet: { borderTopLeftRadius: 16, borderTopRightRadius: 16, paddingHorizontal: 8, paddingBottom: 32 },
  actions: { flexDirection: 'row' },
  spacer: { flex: 1 },
  button: { borderRadius: 8, minHeight: MIN_TAP_TARGET, minWidth: MIN_TAP_TARGET, justifyContent: 'center', paddingHorizontal: 12 },
  buttonLabel: { fontSize: 17 },
});
