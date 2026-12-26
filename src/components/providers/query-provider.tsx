import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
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

/** Refused by a part that was just switched off: ask again what is on, so it hides. */
function createClient(): QueryClient {
  const onError = (error: unknown) => {
    if (isApiError(error) && error.code === 'MODULE_OFF')
      void client.invalidateQueries({ queryKey: ['modules'] });
    // The business now asks for a sign-in code: the shell shows how to set it up.
    if (isApiError(error) && error.code === 'CODE_SETUP_REQUIRED')
      void client.invalidateQueries({ queryKey: ['auth', 'me'] });
  };
  const client: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
    defaultOptions: {
      queries: {
        staleTime: STALE_MS,
        gcTime: DAY_MS,
        retry: shouldRetry,
        refetchOnWindowFocus: false,
      },
      mutations: { retry: false, networkMode: 'always' },
    },
  });
  return client;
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
  const [client] = useState(createClient);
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
