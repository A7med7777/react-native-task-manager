import DateTimePicker from '@react-native-community/datetimepicker';
import { parseLocalDate, toLocalDateString } from '../domain/dates';

interface DueDatePickerProps {
  dueDate?: string;
  onChange: (dueDate: string | undefined) => void;
  onClose: () => void;
}

const CLEAR_BUTTON = { label: 'Clear' };

/**
 * Bridges the native Date picker to the app's "YYYY-MM-DD" due-date strings. On Android,
 * rendering it opens a dialog; the parent unmounts it via onClose once the user responds.
 */
export function DueDatePicker({ dueDate, onChange, onClose }: DueDatePickerProps) {
  const closeWith = (nextDueDate: string | undefined) => {
    onClose();
    onChange(nextDueDate);
  };

  return (
    <DateTimePicker
      mode="date"
      value={dueDate === undefined ? new Date() : parseLocalDate(dueDate)}
      neutralButton={CLEAR_BUTTON}
      onValueChange={(_event, date) => closeWith(toLocalDateString(date))}
      onNeutralButtonPress={() => closeWith(undefined)}
      onDismiss={onClose}
    />
  );
}
