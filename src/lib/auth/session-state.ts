import { create } from 'zustand';
import { onSessionEnd, readRefreshToken } from './session';

type Status = 'starting' | 'signed-in' | 'signed-out';

/** Whether someone is signed in. A saved session counts even offline, until the API refuses it. */
export const useSessionState = create<{ status: Status }>()(() => ({ status: 'starting' }));

onSessionEnd(() => useSessionState.setState({ status: 'signed-out' }));

export const markSignedIn = () => useSessionState.setState({ status: 'signed-in' });

export async function restoreSession(): Promise<void> {
  const token = await readRefreshToken().catch(() => null);
  useSessionState.setState({ status: token ? 'signed-in' : 'signed-out' });
}
