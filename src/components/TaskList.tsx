import { FlatList, StyleSheet, Text, View } from 'react-native';
import { TaskFilter } from '../domain/filter';
import { Task } from '../domain/task';
import { Palette } from '../theme/palettes';
import { TaskRow, TaskRowProps } from './TaskRow';

type TaskRowHandlers = Pick<TaskRowProps, 'onToggle' | 'onRename' | 'onDueDateChange' | 'onDelete'>;

interface TaskListProps extends TaskRowHandlers {
  tasks: Task[];
  filter: TaskFilter;
  today: string;
  palette: Palette;
}

const EMPTY_MESSAGES: Record<TaskFilter, string> = {
  all: 'No tasks yet. Add one above.',
  active: 'Nothing left to do.',
  done: 'No completed tasks yet.',
};

/** Space at the bottom so the undo snackbar never covers the last row. */
const SNACKBAR_CLEARANCE = 96;

export function TaskList({ tasks, filter, today, palette, ...rowHandlers }: TaskListProps) {
  return (
    <FlatList
      data={tasks}
      keyExtractor={(task) => task.id}
      renderItem={({ item }) => <TaskRow task={item} today={today} palette={palette} {...rowHandlers} />}
      ItemSeparatorComponent={RowSeparator}
      ListEmptyComponent={
        <Text style={[styles.empty, { color: palette.mutedText }]}>{EMPTY_MESSAGES[filter]}</Text>
      }
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
    />
  );
}

const RowSeparator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  content: { paddingBottom: SNACKBAR_CLEARANCE },
  separator: { height: 8 },
  empty: { textAlign: 'center', marginTop: 48, fontSize: 16 },
});
