import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MIN_TAP_TARGET, PRESSED_OPACITY } from '../constants';
import { isOverdue, Task } from '../domain/task';
import { Palette } from '../theme/palettes';
import { DueDateField } from './DueDateField';
import { EditableTitle } from './EditableTitle';

export interface TaskRowProps {
  task: Task;
  today: string;
  palette: Palette;
  onToggle: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onDueDateChange: (id: string, dueDate: string | undefined) => void;
  onDelete: (id: string) => void;
}

const CHECKBOX_SIZE = 24;

export function TaskRow({
  task,
  today,
  palette,
  onToggle,
  onRename,
  onDueDateChange,
  onDelete,
}: TaskRowProps) {
  return (
    <View style={[styles.row, { backgroundColor: palette.surface, borderColor: palette.border }]}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={`Complete "${task.title}"`}
        accessibilityState={{ checked: task.completed }}
        onPress={() => onToggle(task.id)}
        style={styles.tapTarget}
      >
        <View
          style={[
            styles.checkbox,
            { borderColor: palette.primary },
            task.completed && { backgroundColor: palette.primary },
          ]}
        >
          {task.completed && <Text style={[styles.checkmark, { color: palette.onPrimary }]}>✓</Text>}
        </View>
      </Pressable>
      <View style={styles.body}>
        <EditableTitle
          title={task.title}
          completed={task.completed}
          palette={palette}
          onSave={(title) => onRename(task.id, title)}
        />
        <DueDateField
          palette={palette}
          dueDate={task.dueDate}
          isOverdue={isOverdue(task, today)}
          onChange={(dueDate) => onDueDateChange(task.id, dueDate)}
        />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Delete "${task.title}"`}
        onPress={() => onDelete(task.id)}
        style={({ pressed }) => [styles.tapTarget, pressed && { opacity: PRESSED_OPACITY }]}
      >
        <Text style={[styles.deleteIcon, { color: palette.danger }]}>✕</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    paddingHorizontal: 4,
  },
  tapTarget: {
    minWidth: MIN_TAP_TARGET,
    minHeight: MIN_TAP_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkbox: {
    width: CHECKBOX_SIZE,
    height: CHECKBOX_SIZE,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: { fontSize: 15, fontWeight: '800' },
  body: { flex: 1, paddingVertical: 4 },
  deleteIcon: { fontSize: 18, fontWeight: '600' },
});
