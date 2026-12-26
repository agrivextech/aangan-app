import { useFormatter, useTranslations } from 'use-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/panel';
import { PhoneLink } from '@/components/ui/phone-link';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useCan } from '@/features/auth';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useCheckIn } from '../../api/use-desk';
import { checkInStop } from '../../lib/desk';
import type { Board, Stay } from '../../types';

export interface StayCardProps {
  stay: Stay;
  rooms: Board['rooms'];
}

export function StayCard({ stay, rooms }: StayCardProps) {
  const t = useTranslations('hotel.desk');
  const can = useCan();
  const isComing = stay.status === 'RESERVED';
  return (
    <Panel>
      <Stack gap={3} pad={4}>
        <Row gap={3} align="flex-start" justify="space-between">
          <Stack isGrowing gap={1}>
            <Row gap={2} isWrapped>
              <Txt size="md" weight="semibold">
                {stay.guest}
              </Txt>
              {stay.isVip ? <Badge tone="brand" label={t('vip')} /> : null}
            </Row>
            <StayFacts stay={stay} />
          </Stack>
          <Txt size={stay.room ? 'lg' : 'sm'} weight="semibold">
            {stay.room ?? t('noRoom')}
          </Txt>
        </Row>
        {stay.warning ? <Txt tone="danger">{stay.warning}</Txt> : null}
        {stay.note ? <Txt>{stay.note}</Txt> : null}
        {stay.guestPhone ? <PhoneLink phone={stay.guestPhone} /> : null}
        {isComing && can('booking.edit') ? <CheckIn stay={stay} rooms={rooms} /> : null}
      </Stack>
    </Panel>
  );
}

function StayFacts({ stay }: { stay: Stay }) {
  const t = useTranslations('hotel.desk');
  const format = useFormatter();
  const day = (iso: string) =>
    format.dateTime(new Date(iso), { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const { roomType, adults, children } = stay;
  return (
    <>
      <Txt size="sm" tone="inkMuted">
        {t('people', { roomType, adults, children })}
      </Txt>
      <Txt size="sm" tone="inkMuted">
        {t('days', { from: day(stay.arrival), to: day(stay.departure) })}
      </Txt>
    </>
  );
}

/** Papers and choosing a room need the back office; a ready guest is let in from here. */
function CheckIn({ stay, rooms }: StayCardProps) {
  const t = useTranslations('hotel.desk');
  const checkIn = useCheckIn();
  const { run } = useMutationFeedback();
  const stop = checkInStop(stay, rooms);
  if (stop)
    return (
      <Txt size="sm" tone="warning">
        {t(`stops.${stop}`)}
      </Txt>
    );
  const save = () => run(checkIn.mutateAsync(stay.id), t('checkedIn', { guest: stay.guest }));
  return <Button label={t('checkIn')} isLoading={checkIn.isPending} onPress={() => void save()} />;
}
