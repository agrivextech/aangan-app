import { useCallback } from 'react';
import { useMe } from '../api/use-me';

/** Hides what the role cannot do. The API still refuses it if the UI gets it wrong. */
export function useCan(): (permission: string | undefined) => boolean {
  const { data } = useMe();
  return useCallback(
    (permission) => !permission || (data?.permissions.includes(permission) ?? false),
    [data],
  );
}
