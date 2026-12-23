import NetInfo from '@react-native-community/netinfo';
import { useSyncExternalStore } from 'react';

let isConnected = true;
const listeners = new Set<() => void>();

NetInfo.addEventListener((state) => {
  const next = state.isConnected !== false;
  if (next === isConnected) return;
  isConnected = next;
  listeners.forEach((notify) => notify());
});

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

export const isOnline = () => isConnected;

/** The phone's own view of the connection: it notices a lost network, not a dead server. */
export function useOnline(): boolean {
  return useSyncExternalStore(subscribe, isOnline, () => true);
}
