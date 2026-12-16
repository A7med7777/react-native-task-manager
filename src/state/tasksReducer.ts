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

export type TaskAction = { type: 'added'; task: Task };

type ActionHandlers = {
  [Type in TaskAction['type']]: (
    state: TasksState,
    action: Extract<TaskAction, { type: Type }>,
  ) => TasksState;
};

const handlers: ActionHandlers = {
  added: (state, { task }) => ({ ...state, tasks: [...state.tasks, task] }),
};

export function initTasksState(tasks: Task[]): TasksState {
  return { tasks, filter: 'all', lastDeleted: undefined };
}

export function tasksReducer(state: TasksState, action: TaskAction): TasksState {
  const handle = handlers[action.type] as (state: TasksState, action: TaskAction) => TasksState;
  return handle(state, action);
}
