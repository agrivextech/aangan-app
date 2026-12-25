import { useCallback } from 'react';
import { isRightUsed } from '@/lib/modules';
import { useMe } from '../api/use-me';
import { useModules } from '../api/use-modules';

/**
 * Hides what the role cannot do, and what the branch does not run. The API still refuses
 * it if the UI gets it wrong.
 */
export function useCan(): (permission: string | undefined) => boolean {
  const { data } = useMe();
  const { data: modules } = useModules();
  return useCallback(
    (permission) =>
      !permission || (!!data?.permissions.includes(permission) && isRightUsed(modules, permission)),
    [data, modules],
  );
}
