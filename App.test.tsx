import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import App from './App';
import { STORAGE_KEYS } from './src/constants';
import { Task } from './src/domain/task';

const storedTask: Task = { id: 's1', title: 'Stored task', completed: false, createdAt: 1 };

const inMemoryGetItem = jest.mocked(AsyncStorage.getItem).getMockImplementation()!;
const contextInsets = jest.mocked(useSafeAreaInsets).getMockImplementation()!;

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  jest.mocked(AsyncStorage.getItem).mockImplementation(inMemoryGetItem);
  jest.mocked(useSafeAreaInsets).mockImplementation(contextInsets);
});

describe('App loading', () => {
  it('shows a loading state until storage answers', async () => {
    jest.mocked(AsyncStorage.getItem).mockImplementation(() => new Promise(() => {}));
    await render(<App />);
    expect(screen.getByLabelText('Loading tasks')).toBeOnTheScreen();
    expect(screen.queryByLabelText('New task title')).not.toBeOnTheScreen();
  });

  it('shows the tasks saved in storage', async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify([storedTask]));
    await render(<App />);
    expect(await screen.findByRole('checkbox', { name: 'Complete "Stored task"' })).toBeOnTheScreen();
  });
});

describe('App layout', () => {
  it('keeps content below the status bar and notch', async () => {
    jest.mocked(useSafeAreaInsets).mockReturnValue({ top: 47, bottom: 34, left: 0, right: 0 });
    await render(<App />);
    expect(screen.getByTestId('app-root')).toHaveStyle({ paddingTop: 47 });
  });
});

describe('App persistence', () => {
  it('saves a newly added task to storage', async () => {
    await render(<App />);
    await fireEvent.changeText(await screen.findByLabelText('New task title'), 'Persist me');
    await fireEvent.press(screen.getByRole('button', { name: 'Add task' }));

    const saved: Task[] = JSON.parse((await AsyncStorage.getItem(STORAGE_KEYS.tasks)) ?? '[]');
    expect(saved.map((task) => task.title)).toEqual(['Persist me']);
  });
});

describe('App load failure', () => {
  it('shows an error and leaves stored data untouched', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.mocked(AsyncStorage.getItem).mockRejectedValue(new Error('disk unavailable'));

    await render(<App />);

    expect(await screen.findByText("Couldn't load your tasks. Your saved data was not changed.")).toBeOnTheScreen();
    expect(screen.queryByLabelText('New task title')).not.toBeOnTheScreen();
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });
});

describe('App theme override', () => {
  it('restores a stored dark override on launch', async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.themeOverride, JSON.stringify('dark'));
    await render(<App />);
    expect(await screen.findByRole('switch', { name: 'Dark mode' })).toBeChecked();
  });

  it('toggles the theme and remembers the choice', async () => {
    await render(<App />);
    const toggle = await screen.findByRole('switch', { name: 'Dark mode' });
    expect(toggle).not.toBeChecked();

    await fireEvent.press(toggle);

    expect(screen.getByRole('switch', { name: 'Dark mode' })).toBeChecked();
    expect(await AsyncStorage.getItem(STORAGE_KEYS.themeOverride)).toBe(JSON.stringify('dark'));
  });
});
