import { IfCan } from '@/features/auth';
import { Plus } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Screen, ScreenFooter } from '@/components/layout/screen';
import { Button } from '@/components/ui/button';
import { ChipGroup } from '@/components/ui/chip-group';
import { Stack } from '@/components/ui/stack';
import { useFloor } from '@/features/tables';
import { kathmanduToday } from '@/lib/format/kathmandu-time';
import { space } from '@/theme/tokens';
import { useBookings } from '../api/use-bookings';
import { expectedGuests, VIEWS } from '../lib/bookings';
import type { Booking, BookingFilter } from '../types';
import { BookingList } from './booking-list';
import { BookingSheet } from './booking-sheet';
import { DayPicker } from './day-picker';

/** Who is coming today, and everything staff do about it at the door. */
export function BookingsScreen() {
  const t = useTranslations('bookings');
  const [date, setDate] = useState(kathmanduToday);
  const [filter, setFilter] = useState<BookingFilter>(null);
  const [editing, setEditing] = useState<Booking | 'new' | null>(null);
  const isDeposits = filter === 'deposits';
  const query = useBookings(isDeposits ? { hasDeposit: true } : { date });
  const areas = useFloor().data ?? [];
  const tables = areas.flatMap((area) => area.tables.filter((table) => table.isActive));
  return (
    <Screen
      title={t('title')}
      detail={query.data && !isDeposits ? t('expected', expectedGuests(query.data)) : undefined}
      backTo="/more"
      footer={
        <IfCan right="reservation.add">
          <ScreenFooter>
            <Button size="lg" icon={Plus} label={t('add')} onPress={() => setEditing('new')} />
          </ScreenFooter>
        </IfCan>
      }
    >
      <Stack gap={3} style={{ paddingVertical: space(3) }}>
        {isDeposits ? null : <DayPicker date={date} onChange={setDate} />}
        <Filters value={filter} onChange={setFilter} />
      </Stack>
      <BookingList query={query} filter={filter} tables={tables} onEdit={setEditing} />
      {editing ? (
        <BookingSheet
          booking={editing === 'new' ? null : editing}
          date={date}
          tables={tables}
          onClose={() => setEditing(null)}
        />
      ) : null}
    </Screen>
  );
}

interface FiltersProps {
  value: BookingFilter;
  onChange: (filter: BookingFilter) => void;
}

function Filters({ value, onChange }: FiltersProps) {
  const t = useTranslations('bookings.filter');
  const ids = [null, ...VIEWS, 'deposits'] as const;
  return (
    <ChipGroup<BookingFilter>
      label={t('label')}
      chips={ids.map((id) => ({ id, label: t(id ?? 'all') }))}
      value={value}
      onChange={onChange}
    />
  );
}
