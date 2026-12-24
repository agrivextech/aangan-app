import { StyleSheet } from 'react-native';
import { useFormatter, useTranslations } from 'use-intl';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { PhoneLink } from '@/components/ui/phone-link';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import type { Table } from '@/features/tables';
import { toKathmandu } from '@/lib/format/kathmandu-time';
import { formatMoney } from '@/lib/format/money';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { viewOf } from '../lib/bookings';
import { depositDue } from '../lib/deposit';
import type { Booking, BookingStatus } from '../types';
import { BookingActions } from './booking-actions';

const TONES: Record<BookingStatus, BadgeTone> = {
  BOOKED: 'neutral',
  CONFIRMED: 'brand',
  SEATED: 'success',
  COMPLETED: 'neutral',
  CANCELLED: 'neutral',
  NO_SHOW: 'danger',
};

export interface BookingCardProps {
  booking: Booking;
  tables: Table[];
  /** The list spans several days, so the time needs its date. */
  hasDate: boolean;
  onEdit: (booking: Booking) => void;
}

export function BookingCard({ booking, tables, hasDate, onEdit }: BookingCardProps) {
  const t = useTranslations('bookings');
  const colors = useColors();
  const isEnded = viewOf(booking) === 'ended';
  return (
    <Stack
      gap={3}
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}
    >
      <Row gap={3} align="flex-start">
        <BookingTime booking={booking} hasDate={hasDate} />
        <Stack isGrowing gap={1}>
          <Txt size="md" weight="semibold" tone={isEnded ? 'inkMuted' : 'ink'}>
            {booking.guestName}
          </Txt>
          <BookingFacts booking={booking} tables={tables} />
        </Stack>
        <Stack gap={1} align="flex-end">
          <Badge tone={TONES[booking.status]} label={t(`status.${booking.status}`)} />
          {booking.isOnline ? <Badge tone="brand" label={t('online')} /> : null}
        </Stack>
      </Row>
      <BookingActions booking={booking} tables={tables} onEdit={() => onEdit(booking)} />
    </Stack>
  );
}

function BookingTime({ booking, hasDate }: Pick<BookingCardProps, 'booking' | 'hasDate'>) {
  const t = useTranslations('bookings');
  const format = useFormatter();
  return (
    <Stack style={styles.time}>
      <Txt size="md" weight="semibold" isNumeric>
        {toKathmandu(booking.reservedFor).time}
      </Txt>
      <Txt size="sm" tone="inkMuted">
        {hasDate
          ? format.dateTime(new Date(booking.reservedFor), { day: 'numeric', month: 'short' })
          : t('duration', { minutes: booking.durationMinutes })}
      </Txt>
    </Stack>
  );
}

function BookingFacts({ booking, tables }: Pick<BookingCardProps, 'booking' | 'tables'>) {
  const t = useTranslations('bookings');
  const { guests, guestPhone, note, cancelReason } = booking;
  const table = tables.find(({ id }) => id === booking.tableId)?.name;
  return (
    <>
      <Txt>{table ? t('partyAt', { guests, table }) : t('party', { guests })}</Txt>
      {guestPhone ? <PhoneLink phone={guestPhone} /> : null}
      <DepositLine booking={booking} />
      {note ? <Txt tone="inkMuted">{note}</Txt> : null}
      {cancelReason ? <Txt tone="inkMuted">{cancelReason}</Txt> : null}
    </>
  );
}

/** Only what still matters: money held, or money the guest has yet to pay. */
function DepositLine({ booking }: { booking: Booking }) {
  const t = useTranslations('bookings.deposit');
  const due = viewOf(booking) === 'expected' ? depositDue(booking) : 0;
  const held = booking.depositLeft;
  return (
    <>
      {held ? <Txt tone="success">{t('held', { amount: formatMoney(held) })}</Txt> : null}
      {due ? <Txt tone="warning">{t('stillToPay', { amount: formatMoney(due) })}</Txt> : null}
    </>
  );
}

const styles = StyleSheet.create({
  card: { flexGrow: 1, borderWidth: 1, borderRadius: radius.md, padding: space(3.5) },
  time: { width: 62 },
});
