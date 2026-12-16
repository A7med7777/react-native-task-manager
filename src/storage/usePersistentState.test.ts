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
    getItem: jest.fn(() => load),
    setItem: jest.fn(() => Promise.resolve()),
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
