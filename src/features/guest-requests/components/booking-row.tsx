import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useFormatter, useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { PhoneLink } from '@/components/ui/phone-link';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { useAnswerBooking } from '../api/use-booking-requests';
import type { BookingRequest } from '../lib/requests';
import { ReasonSheet } from './reason-sheet';

const REASONS = ['full', 'closed', 'bigGroup', 'noAnswer'] as const;

/** A table asked for online: everything needed to answer is on the row. */
export function BookingRow({ request }: { request: BookingRequest }) {
  const t = useTranslations('guestRequests.booking');
  const colors = useColors();
  const answer = useAnswerBooking();
  const { run } = useMutationFeedback();
  const [isDeclining, setIsDeclining] = useState(false);
  const { id, guestName } = request.booking;
  const confirm = () => run(answer.mutateAsync({ id, status: 'CONFIRMED' }), t('confirmed'));
  const decline = (reason: string) =>
    run(answer.mutateAsync({ id, status: 'CANCELLED', reason }), t('declined'));
  return (
    <Stack gap={3} style={[styles.row, { borderColor: colors.line }]}>
      <BookingFacts booking={request.booking} />
      <Row gap={2}>
        <Button
          isWide
          variant="secondary"
          label={t('decline')}
          onPress={() => setIsDeclining(true)}
        />
        <Button isWide label={t('confirm')} isLoading={answer.isPending} onPress={confirm} />
      </Row>
      <ReasonSheet
        title={t('declineTitle', { name: guestName })}
        confirmLabel={t('decline')}
        reasons={REASONS.map((key) => t(`reasons.${key}`))}
        isOpen={isDeclining}
        onClose={() => setIsDeclining(false)}
        isPending={answer.isPending}
        onConfirm={decline}
      />
    </Stack>
  );
}

function BookingFacts({ booking }: { booking: BookingRequest['booking'] }) {
  const t = useTranslations('guestRequests.booking');
  const format = useFormatter();
  const { guestName, guestPhone, guests, reservedFor, note } = booking;
  const when = format.dateTime(new Date(reservedFor), {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
  return (
    <Stack>
      <Txt size="md" weight="semibold">
        {guestName}
      </Txt>
      <Txt>{t('what', { guests, when })}</Txt>
      {guestPhone ? <PhoneLink phone={guestPhone} /> : null}
      {note ? <Txt tone="inkMuted">{note}</Txt> : null}
    </Stack>
  );
}

const styles = StyleSheet.create({
  row: { borderWidth: 1, borderRadius: radius.md, padding: space(3) },
});
