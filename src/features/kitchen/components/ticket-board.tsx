import type { UseQueryResult } from '@tanstack/react-query';
import { RefreshControl, ScrollView, useWindowDimensions } from 'react-native';
import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { EmptyState } from '@/components/ui/empty-state';
import { Row, Stack } from '@/components/ui/stack';
import { usePullRefresh } from '@/hooks/use-pull-refresh';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import type { Kot } from '../types';
import { DishTotals } from './dish-totals';
import { TicketCard } from './ticket-card';

const TICKET_WIDTH = 340;

/** Tickets on the line, oldest first. A tablet fits them side by side. */
export function TicketBoard({ query }: { query: UseQueryResult<Kot[]> }) {
  const t = useTranslations('kitchen');
  const colors = useColors();
  const pull = usePullRefresh(query.refetch);
  return (
    <QueryView query={query}>
      {(tickets) => (
        <ScrollView
          contentContainerStyle={{
            gap: space(3),
            paddingHorizontal: space(4),
            paddingBottom: space(4),
          }}
          refreshControl={
            <RefreshControl
              refreshing={pull.isRefreshing}
              onRefresh={pull.onRefresh}
              colors={[colors.brand]}
            />
          }
        >
          {tickets.length ? null : (
            <EmptyState title={t('emptyTitle')} description={t('emptyHint')} />
          )}
          <DishTotals tickets={tickets} />
          <TicketColumns tickets={tickets} />
        </ScrollView>
      )}
    </QueryView>
  );
}

/** Dealt left to right, so the oldest tickets stay along the top. */
function TicketColumns({ tickets }: { tickets: Kot[] }) {
  const { width } = useWindowDimensions();
  const count = Math.max(1, Math.floor(width / TICKET_WIDTH));
  const columns = Array.from({ length: count }, (_, i) =>
    tickets.filter((_ticket, index) => index % count === i),
  );
  return (
    <Row gap={3} align="flex-start">
      {columns.map((column, index) => (
        <Stack key={index} gap={3} isGrowing>
          {column.map((kot) => (
            <TicketCard key={kot.id} kot={kot} />
          ))}
        </Stack>
      ))}
    </Row>
  );
}
