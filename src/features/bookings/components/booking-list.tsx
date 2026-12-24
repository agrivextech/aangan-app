import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { CardList } from '@/components/ui/card-list';
import { EmptyState } from '@/components/ui/empty-state';
import type { Table } from '@/features/tables';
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
  const isDeposits = filter === 'deposits';
  const kind = filter ? (isDeposits ? 'noDeposits' : 'noMatch') : 'empty';
  return (
    <QueryView query={query}>
      {(bookings) => (
        <CardList
          items={isDeposits ? bookings : inView(bookings, filter)}
          renderCard={(item) => (
            <BookingCard booking={item} tables={tables} hasDate={isDeposits} onEdit={onEdit} />
          )}
          empty={<EmptyState title={t(`${kind}.title`)} description={t(`${kind}.description`)} />}
          refetch={query.refetch}
        />
      )}
    </QueryView>
  );
}
