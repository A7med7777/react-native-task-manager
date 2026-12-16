import { useEffect, useReducer } from 'react';
import { LayoutAnimation, StyleSheet, View } from 'react-native';
import { AddTaskForm } from '../components/AddTaskForm';
import { Header } from '../components/Header';
import { TaskList } from '../components/TaskList';
import { toLocalDateString } from '../domain/dates';
import { createTask, Task } from '../domain/task';
import { countCompleted, filterTasks, sortTasks } from '../state/selectors';
import { initTasksState, TaskAction, tasksReducer } from '../state/tasksReducer';
import { ColorScheme } from '../theme/colorScheme';
import { Palette } from '../theme/palettes';

interface TaskScreenProps {
  initialTasks: Task[];
  onTasksChange: (tasks: Task[]) => void;
  palette: Palette;
  colorScheme: ColorScheme;
  onToggleTheme: () => void;
}

const newTaskId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export function TaskScreen({ initialTasks, onTasksChange, palette, colorScheme, onToggleTheme }: TaskScreenProps) {
  const [state, dispatch] = useReducer(tasksReducer, initialTasks, initTasksState);

  useEffect(() => onTasksChange(state.tasks), [state.tasks, onTasksChange]);

  const dispatchAnimated = (action: TaskAction) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    dispatch(action);
  };

  const addTask = (title: string, dueDate: string | undefined) =>
    dispatchAnimated({ type: 'added', task: createTask({ title, dueDate, id: newTaskId(), now: Date.now() }) });

  const visibleTasks = sortTasks(filterTasks(state.tasks, state.filter));

  return (
    <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <Header
        palette={palette}
        doneCount={countCompleted(state.tasks)}
        totalCount={state.tasks.length}
        colorScheme={colorScheme}
        onToggleTheme={onToggleTheme}
      />
      <AddTaskForm palette={palette} onAdd={addTask} />
      <TaskList
        tasks={visibleTasks}
        filter={state.filter}
        today={toLocalDateString(new Date())}
        palette={palette}
        onToggle={(id) => dispatchAnimated({ type: 'toggled', id })}
        onRename={(id, title) => dispatch({ type: 'renamed', id, title })}
        onDueDateChange={(id, dueDate) => dispatchAnimated({ type: 'dueDateChanged', id, dueDate })}
        onDelete={() => {}}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 16, paddingTop: 16, gap: 12 },
});
