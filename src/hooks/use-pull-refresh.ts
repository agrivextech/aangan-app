import { useCallback, useState } from 'react';

/** Spins only for a refresh the person asked for, not for background ones. */
export function usePullRefresh(refetch: () => Promise<unknown>) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    void refetch().finally(() => setIsRefreshing(false));
  }, [refetch]);
  return { isRefreshing, onRefresh };
}
