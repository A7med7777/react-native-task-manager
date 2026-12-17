import { act, renderHook } from '@testing-library/react-native';
import { KeyValueStore, usePersistentState } from './usePersistentState';

const KEY = 'test-key';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function fakeStoreReturning(load: Promise<string | null>) {
  const store: jest.Mocked<KeyValueStore> = {
    getItem: jest.fn((_key: string) => load),
    setItem: jest.fn((_key: string, _value: string) => Promise.resolve()),
  };
  return store;
}

describe('usePersistentState loading', () => {
  it('reports not loaded and the initial value until storage answers', async () => {
    const pendingLoad = deferred<string | null>();
    const store = fakeStoreReturning(pendingLoad.promise);
    const { result } = await renderHook(() => usePersistentState(KEY, ['initial'], store));

    expect(result.current.isLoaded).toBe(false);
    expect(result.current.value).toEqual(['initial']);

    await act(async () => pendingLoad.resolve(JSON.stringify(['stored'])));

    expect(store.getItem).toHaveBeenCalledWith(KEY);
    expect(result.current.isLoaded).toBe(true);
    expect(result.current.value).toEqual(['stored']);
  });

  it('keeps the initial value when nothing is stored yet', async () => {
    const store = fakeStoreReturning(Promise.resolve(null));
    const { result } = await renderHook(() => usePersistentState(KEY, 'initial', store));

    expect(result.current.isLoaded).toBe(true);
    expect(result.current.value).toBe('initial');
  });
});

describe('usePersistentState saving', () => {
  it('updates the value and writes it to storage as JSON', async () => {
    const store = fakeStoreReturning(Promise.resolve(null));
    const { result } = await renderHook(() => usePersistentState(KEY, ['a'], store));

    await act(async () => result.current.setValue(['a', 'b']));

    expect(result.current.value).toEqual(['a', 'b']);
    expect(store.setItem).toHaveBeenCalledWith(KEY, JSON.stringify(['a', 'b']));
  });
});

describe('usePersistentState load failure', () => {
  let consoleError: jest.SpyInstance;

  beforeEach(() => {
    consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => consoleError.mockRestore());

  it.each([
    ['storage rejects', () => Promise.reject(new Error('disk unavailable'))],
    ['stored JSON is corrupt', () => Promise.resolve('{not json')],
  ])('surfaces and logs the error when %s', async (_case, failingLoad) => {
    const store = fakeStoreReturning(failingLoad());
    const { result } = await renderHook(() => usePersistentState(KEY, [], store));

    expect(result.current.loadError).toBeInstanceOf(Error);
    expect(result.current.isLoaded).toBe(false);
    expect(consoleError).toHaveBeenCalledWith(
      expect.stringContaining(KEY),
      result.current.loadError,
    );
  });

  it('never writes to storage after a failed load, so stored data is kept', async () => {
    const store = fakeStoreReturning(Promise.reject(new Error('disk unavailable')));
    const { result } = await renderHook(() => usePersistentState(KEY, ['a'], store));

    await act(async () => result.current.setValue([]));

    expect(store.setItem).not.toHaveBeenCalled();
  });
});

describe('usePersistentState save failure', () => {
  it('logs a failed write instead of swallowing it', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    const writeError = new Error('quota exceeded');
    const store = fakeStoreReturning(Promise.resolve(null));
    store.setItem.mockRejectedValue(writeError);
    const { result } = await renderHook(() => usePersistentState(KEY, 'a', store));

    await act(async () => result.current.setValue('b'));

    expect(consoleError).toHaveBeenCalledWith(expect.stringContaining(KEY), writeError);
    consoleError.mockRestore();
  });
});
