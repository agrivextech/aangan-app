import { FlatList, RefreshControl } from 'react-native';
import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { EmptyState } from '@/components/ui/empty-state';
import type { Table } from '@/features/tables';
import { usePullRefresh } from '@/hooks/use-pull-refresh';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import type { useBookings } from '../api/use-bookings';
import { inView } from '../lib/bookings';
import type { Booking, BookingFilter } from '../types';
import { BookingCard } from './booking-card';

export interface BookingListProps {
  query: ReturnType<typeof useBookings>;
  filter: BookingFilter;
  tables: Table[];
  onEdit: (booking: Booking) => void;
}

export function BookingList({ query, filter, tables, onEdit }: BookingListProps) {
  const t = useTranslations('bookings');
  const colors = useColors();
  const pull = usePullRefresh(query.refetch);
  const isDeposits = filter === 'deposits';
  const kind = filter ? (isDeposits ? 'noDeposits' : 'noMatch') : 'empty';
  return (
    <QueryView query={query}>
      {(bookings) => (
        <FlatList
          data={isDeposits ? bookings : inView(bookings, filter)}
          keyExtractor={(booking) => booking.id}
          renderItem={({ item }) => (
            <BookingCard booking={item} tables={tables} hasDate={isDeposits} onEdit={onEdit} />
          )}
          ListEmptyComponent={
            <EmptyState title={t(`${kind}.title`)} description={t(`${kind}.description`)} />
          }
          contentContainerStyle={{
            gap: space(2.5),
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
        />
      )}
    </QueryView>
  );
}
