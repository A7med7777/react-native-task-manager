import { useEffect, useState } from 'react';

export interface KeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

export interface PersistentState<T> {
  value: T;
  isLoaded: boolean;
}

export function usePersistentState<T>(
  key: string,
  initialValue: T,
  store: KeyValueStore,
): PersistentState<T> {
  const [value, setValue] = useState(initialValue);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    store.getItem(key).then((stored) => {
      if (stored !== null) {
        setValue(JSON.parse(stored) as T);
      }
      setIsLoaded(true);
    });
  }, [key, store]);

  return { value, isLoaded };
}
