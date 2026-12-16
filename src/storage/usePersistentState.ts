import { useCallback, useEffect, useState } from 'react';

export interface KeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

export interface PersistentState<T> {
  value: T;
  setValue: (next: T) => void;
  isLoaded: boolean;
  loadError?: Error;
}

type StoredValue<T> = { found: false } | { found: true; value: T };

async function readStoredValue<T>(store: KeyValueStore, key: string): Promise<StoredValue<T>> {
  const stored = await store.getItem(key);
  return stored === null ? { found: false } : { found: true, value: JSON.parse(stored) as T };
}

const toError = (reason: unknown) => (reason instanceof Error ? reason : new Error(String(reason)));

/**
 * State mirrored to storage under `key`. Writes are refused until the stored value has
 * loaded, so a failed or pending load can never overwrite the user's saved data.
 */
export function usePersistentState<T>(
  key: string,
  initialValue: T,
  store: KeyValueStore,
): PersistentState<T> {
  const [value, setStateValue] = useState(initialValue);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<Error>();

  useEffect(() => {
    const applyStoredValue = (stored: StoredValue<T>) => {
      if (stored.found) {
        setStateValue(stored.value);
      }
      setIsLoaded(true);
    };
    const reportLoadFailure = (reason: unknown) => {
      const error = toError(reason);
      console.error(`Failed to load "${key}" from storage`, error);
      setLoadError(error);
    };
    readStoredValue<T>(store, key).then(applyStoredValue, reportLoadFailure);
  }, [key, store]);

  const setValue = useCallback(
    (next: T) => {
      setStateValue(next);
      if (isLoaded) {
        store.setItem(key, JSON.stringify(next)).catch((error: unknown) => {
          console.error(`Failed to save "${key}" to storage`, toError(error));
        });
      }
    },
    [key, store, isLoaded],
  );

  return { value, setValue, isLoaded, loadError };
}
