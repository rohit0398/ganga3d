'use client';
import { useSyncExternalStore } from 'react';
const subscribe = () => () => {};
// Interactive controls wait for their handlers instead of accepting a lost early click.
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
