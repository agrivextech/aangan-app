import { useCan } from '@/features/auth';
import { Ellipsis } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { MenuSheet } from '@/components/ui/menu-sheet';
import { Row } from '@/components/ui/stack';
import { newTableOrderPath } from '@/features/orders';
import type { Table } from '@/features/tables';
import { useBookingMenu, type OpenSheet } from '../hooks/use-booking-menu';
import { viewOf } from '../lib/bookings';
import type { Booking } from '../types';
import { DepositSheet } from './deposit-sheet';
import { EndingSheet } from './ending-sheet';
import { KeepDepositSheet } from './keep-deposit-sheet';
import { SeatSheet } from './seat-sheet';

export interface BookingActionsProps {
  booking: Booking;
  tables: Table[];
  onEdit: () => void;
}

/** Seating is the one thing done at the door, so it is a button; the rest is a tap away. */
export function BookingActions({ booking, tables, onEdit }: BookingActionsProps) {
  const t = useTranslations('bookings');
  const [open, setOpen] = useState<OpenSheet | 'menu' | null>(null);
  const actions = useBookingMenu({ booking, onEdit, onOpen: setOpen });
  const close = () => setOpen(null);
  const isExpected = useCan()('reservation.edit') && viewOf(booking) === 'expected';
  const isSeated = viewOf(booking) === 'seated' && !!booking.tableId;
  if (!isExpected && !isSeated && !actions.length) return null;
  return (
    <Row gap={2} justify="flex-end">
      {isExpected ? (
        <Button isWide label={t('move.SEATED')} onPress={() => setOpen('seat')} />
      ) : null}
      {isSeated ? <GoToTable tableId={booking.tableId ?? ''} /> : null}
      {actions.length ? (
        <IconButton
          hasBorder
          icon={Ellipsis}
          label={t('moreFor', { name: booking.guestName })}
          onPress={() => setOpen('menu')}
        />
      ) : null}
      <MenuSheet
        isOpen={open === 'menu'}
        onClose={close}
        title={booking.guestName}
        actions={actions}
      />
      {open === 'seat' ? <SeatSheet booking={booking} tables={tables} onClose={close} /> : null}
      {open && open !== 'menu' && open !== 'seat' ? (
        <MoreSheet kind={open} booking={booking} onClose={close} />
      ) : null}
    </Row>
  );
}

function GoToTable({ tableId }: { tableId: string }) {
  const t = useTranslations('bookings');
  const router = useRouter();
  return (
    <Button
      isWide
      variant="secondary"
      label={t('goToTable')}
      onPress={() => router.push(newTableOrderPath(tableId))}
    />
  );
}

interface MoreSheetProps {
  kind: Exclude<OpenSheet, 'seat'>;
  booking: Booking;
  onClose: () => void;
}

function MoreSheet({ kind, ...rest }: MoreSheetProps) {
  if (kind === 'take' || kind === 'return') return <DepositSheet kind={kind} {...rest} />;
  if (kind === 'keep') return <KeepDepositSheet {...rest} />;
  return <EndingSheet ending={kind} {...rest} />;
}
