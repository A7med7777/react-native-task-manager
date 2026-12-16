import { useCallback, useEffect, useState } from 'react';

export interface KeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

export interface PersistentState<T> {
  value: T;
  setValue: (next: T) => void;
  isLoaded: boolean;
}

export function usePersistentState<T>(
  key: string,
  initialValue: T,
  store: KeyValueStore,
): PersistentState<T> {
  const [value, setStateValue] = useState(initialValue);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    store.getItem(key).then((stored) => {
      if (stored !== null) {
        setStateValue(JSON.parse(stored) as T);
      }
      setIsLoaded(true);
    });
  }, [key, store]);

  const setValue = useCallback(
    (next: T) => {
      setStateValue(next);
      store.setItem(key, JSON.stringify(next));
    },
    [key, store],
  );

  return { value, setValue, isLoaded };
}
