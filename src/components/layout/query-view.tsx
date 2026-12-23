import type { ReactNode } from 'react';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { SkeletonList } from '@/components/ui/skeleton';
import { useErrorMessage } from '@/i18n/use-error-message';

export interface QueryViewProps<T> {
  query: { data: T | undefined; error: unknown; refetch: () => Promise<unknown> };
  children: (data: T) => ReactNode;
}

/** What loaded, or a skeleton, or what went wrong. Old data stays up when a refresh fails. */
export function QueryView<T>({ query, children }: QueryViewProps<T>) {
  const t = useTranslations('common');
  const errorMessage = useErrorMessage();
  if (query.data !== undefined) return children(query.data);
  if (!query.error) return <SkeletonList />;
  return (
    <EmptyState
      title={errorMessage(query.error)}
      action={
        <Button variant="secondary" label={t('retry')} onPress={() => void query.refetch()} />
      }
    />
  );
}
