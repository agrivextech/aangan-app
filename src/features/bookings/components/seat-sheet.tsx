import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { CheckRow } from '@/components/ui/check-row';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { newTableOrderPath } from '@/features/orders';
import type { Table } from '@/features/tables';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useSeatBooking } from '../api/use-bookings';
import { seatChoices } from '../lib/bookings';
import type { Booking } from '../types';

export interface SeatSheetProps {
  booking: Booking;
  tables: Table[];
  onClose: () => void;
}

/** Picks the table the guests sit at, then opens it to take their order. */
export function SeatSheet({ booking, tables, onClose }: SeatSheetProps) {
  const t = useTranslations('bookings.seat');
  const router = useRouter();
  const seat = useSeatBooking();
  const { run } = useMutationFeedback();
  const choices = seatChoices(tables, booking);
  const [tableId, setTableId] = useState(choices.find((table) => table.id === booking.tableId)?.id);
  const submit = async () => {
    if (!tableId) return;
    const task = seat.mutateAsync({ booking, tableId });
    if (!(await run(task, t('done', { name: booking.guestName })))) return;
    onClose();
    router.push(newTableOrderPath(tableId));
  };
  return (
    <ConfirmSheet
      isOpen
      onClose={onClose}
      title={t('title', { name: booking.guestName })}
      description={t('description', { guests: booking.guests })}
      confirmLabel={t('submit')}
      isDisabled={!tableId}
      isPending={seat.isPending}
      onConfirm={submit}
    >
      <TableChoices tables={choices} value={tableId} onChange={setTableId} />
    </ConfirmSheet>
  );
}

interface TableChoicesProps {
  tables: Table[];
  value: string | undefined;
  onChange: (tableId: string) => void;
}

function TableChoices({ tables, value, onChange }: TableChoicesProps) {
  const t = useTranslations('bookings.seat');
  if (!tables.length) return <Txt tone="inkMuted">{t('noneFree')}</Txt>;
  return (
    <Stack gap={2} accessibilityRole="radiogroup" accessibilityLabel={t('table')}>
      {tables.map((table) => (
        <CheckRow
          key={table.id}
          isRadio
          label={table.name}
          detail={t('seats', { count: table.seats })}
          isChecked={value === table.id}
          onChange={() => onChange(table.id)}
        />
      ))}
    </Stack>
  );
}
