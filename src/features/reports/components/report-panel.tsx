import type { ReactNode } from 'react';
import { useTranslations } from 'use-intl';
import { EmptyState } from '@/components/ui/empty-state';
import { Panel, PanelHeader } from '@/components/ui/panel';
import { Skeleton } from '@/components/ui/skeleton';
import { Stack } from '@/components/ui/stack';

export interface ReportPanelProps<T> {
  title: string;
  about?: string;
  /** Undefined while it loads. */
  rows: T[] | undefined;
  children: (rows: T[]) => ReactNode;
}

/** A titled list that says so when the dates hold nothing. */
export function ReportPanel<T>({ title, about, rows, children }: ReportPanelProps<T>) {
  const t = useTranslations('reports');
  return (
    <Panel>
      <PanelHeader title={title} description={about} />
      {rows?.length ? children(rows) : null}
      {rows?.length === 0 ? (
        <EmptyState title={t('nothing')} description={t('nothingAbout')} />
      ) : null}
      {rows ? null : (
        <Stack pad={4}>
          <Skeleton height={120} />
        </Stack>
      )}
    </Panel>
  );
}
