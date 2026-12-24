import Constants from 'expo-constants';
import { isApiError } from '@/lib/api/api-error';
import { API_URL } from '@/lib/api/config';

const MAX_PER_START = 10;
const LIMITS = { message: 500, stack: 4000 };

type CrashHandler = (error: unknown, isFatal?: boolean) => void;

/** React Native's own hook for crashes, which its types leave out. */
const nativeCrashes = (
  globalThis as {
    ErrorUtils?: {
      getGlobalHandler: () => CrashHandler;
      setGlobalHandler: (handler: CrashHandler) => void;
    };
  }
).ErrorUtils;

const sent = new Set<string>();

/** Tells Aangan about a crash, once per start. Never throws. */
export function reportProblem(reason: unknown, page?: string): void {
  const error = reason instanceof Error ? reason : new Error(String(reason));
  if (isApiError(error) || sent.has(error.message) || sent.size >= MAX_PER_START) return;
  sent.add(error.message);
  const body = {
    app: 'app',
    message: `${error.name}: ${error.message}`.slice(0, LIMITS.message),
    stack: error.stack?.slice(0, LIMITS.stack),
    page,
    version: Constants.expoConfig?.version,
  };
  void fetch(`${API_URL}/v1/problems`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).catch(() => undefined);
}

/** Crashes outside a screen, such as in a tap or a timer. The usual handling follows. */
export function watchForCrashes(): void {
  const usual = nativeCrashes?.getGlobalHandler();
  nativeCrashes?.setGlobalHandler((error, isFatal) => {
    reportProblem(error);
    usual?.(error, isFatal);
  });
}
