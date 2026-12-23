import { QueryClient } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import Constants from 'expo-constants';
import { useState, type ReactNode } from 'react';
import { isApiError } from '@/lib/api/api-error';
import { queryPersister } from '@/lib/offline/query-persister';

const STALE_MS = 30_000;
const MAX_RETRIES = 2;
const DAY_MS = 24 * 60 * 60 * 1000;

function shouldRetry(failureCount: number, error: unknown): boolean {
  if (isApiError(error) && error.status < 500) return false;
  return failureCount < MAX_RETRIES;
}

export interface QueryProviderProps {
  children: ReactNode;
}

/**
 * Saved queries come back after a restart or a lost connection, so the phone keeps
 * showing the menu and floor. Mutations run at once and fail fast when offline:
 * the order outbox decides what can wait for the connection.
 */
export function QueryProvider({ children }: QueryProviderProps) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: STALE_MS,
            gcTime: DAY_MS,
            retry: shouldRetry,
            refetchOnWindowFocus: false,
          },
          mutations: { retry: false, networkMode: 'always' },
        },
      }),
  );
  return (
    <PersistQueryClientProvider
      client={client}
      persistOptions={{
        persister: queryPersister,
        maxAge: DAY_MS,
        buster: Constants.expoConfig?.version ?? 'dev',
      }}
    >
      {children}
    </PersistQueryClientProvider>
  );
}
