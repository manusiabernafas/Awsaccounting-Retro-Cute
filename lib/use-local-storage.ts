'use client';

import { useCallback, useSyncExternalStore } from 'react';

const snapshotCache = new Map<
  string,
  { raw: string | null; parsed: unknown }
>();

const STORAGE_EVENT = 'awsaccounting-local-storage';

export function useLocalStorageState<T>(
  key: string,
  initialValue: T
): [T, (updater: T | ((prev: T) => T)) => void] {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const handleStorage = (e: StorageEvent) => {
        if (e.key === null || e.key === key) {
          onStoreChange();
        }
      };
      const handleCustom = (e: Event) => {
        const customEvent = e as CustomEvent<string>;
        if (!customEvent.detail || customEvent.detail === key) {
          onStoreChange();
        }
      };

      window.addEventListener('storage', handleStorage);
      window.addEventListener(STORAGE_EVENT, handleCustom);
      return () => {
        window.removeEventListener('storage', handleStorage);
        window.removeEventListener(STORAGE_EVENT, handleCustom);
      };
    },
    [key]
  );

  const getSnapshot = useCallback((): T => {
    try {
      const raw = window.localStorage.getItem(key);
      const cached = snapshotCache.get(key);
      if (cached && cached.raw === raw) {
        return cached.parsed as T;
      }
      if (raw === null) {
        snapshotCache.set(key, { raw: null, parsed: initialValue });
        return initialValue;
      }
      const parsed = JSON.parse(raw) as T;
      snapshotCache.set(key, { raw, parsed });
      return parsed;
    } catch {
      return initialValue;
    }
  }, [key, initialValue]);

  const getServerSnapshot = useCallback((): T => initialValue, [initialValue]);

  const value = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      const current = getSnapshot();
      const nextValue =
        typeof updater === 'function'
          ? (updater as (prev: T) => T)(current)
          : updater;

      try {
        const raw = JSON.stringify(nextValue);
        window.localStorage.setItem(key, raw);
        snapshotCache.set(key, { raw, parsed: nextValue });
        window.dispatchEvent(new CustomEvent(STORAGE_EVENT, { detail: key }));
      } catch {
        // Ignore storage quota errors
      }
    },
    [getSnapshot, key]
  );

  return [value, setValue];
}
