import { useCallback, useEffect, useReducer } from 'react';
import { LayoutAnimation, StyleSheet, View } from 'react-native';
import { AddTaskForm } from '../components/AddTaskForm';
import { FilterBar } from '../components/FilterBar';
import { Header } from '../components/Header';
import { TaskList } from '../components/TaskList';
import { UndoSnackbar } from '../components/UndoSnackbar';
import { createTask, Task } from '../domain/task';
import { useToday } from '../hooks/useToday';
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
  const today = useToday();

  useEffect(() => onTasksChange(state.tasks), [state.tasks, onTasksChange]);

  const dispatchAnimated = (action: TaskAction) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    dispatch(action);
  };

  const addTask = (title: string, dueDate: string | undefined) =>
    dispatchAnimated({ type: 'added', task: createTask({ title, dueDate, id: newTaskId(), now: Date.now() }) });

  const expireUndo = useCallback(() => dispatch({ type: 'undoExpired' }), []);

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
      <FilterBar
        palette={palette}
        selected={state.filter}
        onSelect={(filter) => dispatchAnimated({ type: 'filterChanged', filter })}
      />
      <TaskList
        tasks={visibleTasks}
        filter={state.filter}
        today={today}
        palette={palette}
        onToggle={(id) => dispatchAnimated({ type: 'toggled', id })}
        onRename={(id, title) => dispatch({ type: 'renamed', id, title })}
        // Not animated: iOS crashes if a layout animation runs while the date sheet's Modal unmounts.
        onDueDateChange={(id, dueDate) => dispatch({ type: 'dueDateChanged', id, dueDate })}
        onDelete={(id) => dispatchAnimated({ type: 'deleted', id })}
      />
      {state.lastDeleted && (
        <UndoSnackbar
          key={state.lastDeleted.task.id}
          palette={palette}
          taskTitle={state.lastDeleted.task.title}
          onUndo={() => dispatchAnimated({ type: 'undoDeleted' })}
          onExpire={expireUndo}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 16, paddingTop: 16, gap: 12 },
});
