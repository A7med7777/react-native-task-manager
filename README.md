# Task Manager (React Native)

A small task manager built with Expo and TypeScript: add, complete, edit, schedule,
filter and delete tasks with undo. Everything is saved on the device.

## Setup

**Requirements**

- **Node.js 26** (the current LTS line). Expo supports any active Node LTS, so no
  version pin is needed. Check yours with `node --version`.
- npm (bundled with Node).
- To run on a phone: the **Expo Go** app (Android), on the same network as your computer.
- To run on an emulator: **Android Studio** with an Android Virtual Device running.

**Install**

```sh
npm install
```

**Run**

```sh
npx expo start
```

Then either:

- **Expo Go:** scan the QR code shown in the terminal with the Expo Go app, or
- **Android emulator:** start an emulator in Android Studio, then press `a` in the
  terminal (or run `npm run android`).

**Test and type-check**

```sh
npm test            # Jest + React Native Testing Library
npm run typecheck   # tsc --noEmit
```

Tests run in the `America/New_York` timezone (set in `jest.global-setup.js`) so that
mistakes mixing local and UTC dates fail visibly on any machine.

## Using the app

| To…                     | Do this                                                                 |
| ----------------------- | ----------------------------------------------------------------------- |
| Add a task              | Type a title and tap **Add**. Add stays disabled until there is text.   |
| Add with a due date     | Tap **+ Due date** under the input before tapping **Add**.              |
| Complete / reopen       | Tap the checkbox. Completed tasks are struck through and move to the bottom. |
| Edit a title            | Tap the title, type, then press Enter or tap away. A blank title is ignored and the old one stays. |
| Change or clear a date  | Tap the date on a task. Pick a new day, or tap **Clear** in the picker. |
| Delete                  | Tap **✕**. The task is removed at once; tap **UNDO** in the snackbar within 5 seconds to restore it exactly as it was. Only the latest delete can be undone. |
| Filter                  | Use **All / Active / Done**. The app always opens on All.               |
| Switch theme            | Tap the ☾ / ☀ button in the header. The app follows the system theme until you toggle; your choice is remembered. |

**Order of the list:** incomplete tasks with a due date (soonest first), then
incomplete tasks without one (newest first), then completed tasks. Sorting happens
when the list is shown and never changes the saved order.

**Overdue:** an incomplete task whose due date is before today is shown in bold red
and labelled "Overdue". A task due today is not overdue.

**Saving:** tasks and the theme choice are saved on every change and restored at
launch. If saved data can't be read, the app shows an error and doesn't touch it, so
it is never replaced by an empty list.

## How it is built

```
App.tsx                      composition root: storage, theme, loading/error gate
src/screens/TaskScreen.tsx   the single useReducer; wires the components
src/state/tasksReducer.ts    pure state transitions (add, toggle, rename, delete, undo…)
src/state/selectors.ts       filtering (lookup table by filter) and display sort
src/domain/                  Task type and rules (createTask, isOverdue), date helpers
src/storage/usePersistentState.ts  one hook for "state backed by a storage key"
src/theme/                   light/dark palettes and scheme resolution
src/components/              presentational components
```

- **State:** one `useReducer` in `TaskScreen`, passed down as props. Every transition
  is a pure function with its own unit tests.
- **Persistence:** `usePersistentState(key, initial, store)` returns
  `{ value, setValue, isLoaded, loadError }` and is used for both the tasks and the
  theme override. `TaskScreen` is mounted only after the tasks have loaded, so the
  empty initial state can never be saved over real data. Writes are also refused
  after a failed load, and save failures are logged.
- **Dates:** due dates are stored as local `"YYYY-MM-DD"` strings, not timestamps, so
  "overdue" is a string comparison with today's local date and can't be off by a day
  because of timezones.

## Third-party libraries

| Library | Purpose |
| ------- | ------- |
| `expo`, `react-native`, `react` | App runtime and core UI components. Animations use the built-in `LayoutAnimation`; press feedback uses `Pressable`. |
| `expo-status-bar` | Sets the status bar style to match the light/dark theme. |
| `@react-native-async-storage/async-storage` | Saves tasks and the theme choice on the device. |
| `@react-native-community/datetimepicker` | Native date picker for setting, changing and clearing due dates. |
| `jest`, `jest-expo` (dev) | Test runner, with Expo's preset for React Native. |
| `@testing-library/react-native`, `test-renderer` (dev) | Renders components in tests and queries them by role and label, the way users and screen readers find them. |
| `typescript`, `@types/*` (dev) | Static type checking. |
