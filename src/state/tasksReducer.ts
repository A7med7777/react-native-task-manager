import { TaskFilter } from '../domain/filter';
import { Task } from '../domain/task';

export interface DeletedTask {
  task: Task;
  index: number;
}

export interface TasksState {
  tasks: Task[];
  filter: TaskFilter;
  lastDeleted?: DeletedTask;
}

export type TaskAction =
  | { type: 'added'; task: Task }
  | { type: 'toggled'; id: string }
  | { type: 'renamed'; id: string; title: string }
  | { type: 'dueDateChanged'; id: string; dueDate: string | undefined }
  | { type: 'deleted'; id: string }
  | { type: 'undoDeleted' }
  | { type: 'undoExpired' }
  | { type: 'filterChanged'; filter: TaskFilter };

type ActionHandlers = {
  [Type in TaskAction['type']]: (
    state: TasksState,
    action: Extract<TaskAction, { type: Type }>,
  ) => TasksState;
};

const NOT_FOUND = -1;

function updateTask(
  state: TasksState,
  id: string,
  change: (task: Task) => Partial<Task>,
): TasksState {
  const tasks = state.tasks.map((task) => (task.id === id ? { ...task, ...change(task) } : task));
  return { ...state, tasks };
}

const handlers: ActionHandlers = {
  added: (state, { task }) => ({ ...state, tasks: [...state.tasks, task] }),
  toggled: (state, { id }) => updateTask(state, id, (task) => ({ completed: !task.completed })),
  renamed: (state, { id, title }) => {
    const trimmedTitle = title.trim();
    return trimmedTitle === '' ? state : updateTask(state, id, () => ({ title: trimmedTitle }));
  },
  dueDateChanged: (state, { id, dueDate }) => updateTask(state, id, () => ({ dueDate })),
  deleted: (state, { id }) => {
    const index = state.tasks.findIndex((task) => task.id === id);
    if (index === NOT_FOUND) {
      return state;
    }
    return {
      ...state,
      tasks: state.tasks.filter((task) => task.id !== id),
      lastDeleted: { task: state.tasks[index], index },
    };
  },
  undoDeleted: (state) => {
    if (!state.lastDeleted) {
      return state;
    }
    const { task, index } = state.lastDeleted;
    const tasks = [...state.tasks.slice(0, index), task, ...state.tasks.slice(index)];
    return { ...state, tasks, lastDeleted: undefined };
  },
  undoExpired: (state) => ({ ...state, lastDeleted: undefined }),
  filterChanged: (state, { filter }) => ({ ...state, filter }),
};

export function initTasksState(tasks: Task[]): TasksState {
  return { tasks, filter: 'all', lastDeleted: undefined };
}

export function tasksReducer(state: TasksState, action: TaskAction): TasksState {
  const handle = handlers[action.type] as (state: TasksState, action: TaskAction) => TasksState;
  return handle(state, action);
}
