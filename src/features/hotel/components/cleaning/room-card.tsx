import { IfCan } from '@/features/auth';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useSetCondition } from '../../api/use-house';
import { nextCondition } from '../../lib/cleaning';
import type { CleaningRoom, RoomCondition } from '../../types';
import { RoomMenu } from './room-menu';

const TONES: Record<RoomCondition, BadgeTone> = {
  DIRTY: 'danger',
  CLEANING: 'warning',
  CLEAN: 'success',
  INSPECTED: 'success',
};

/** Tap for more to do in the room; the button is the usual next step. */
export function RoomCard({ room }: { room: CleaningRoom }) {
  const t = useTranslations('hotel');
  const [isOpen, setIsOpen] = useState(false);
  const { number, floor, roomType: type, condition } = room;
  return (
    <>
      <Card
        label={t('house.open', { room: number })}
        edge={room.isWanted && condition === 'DIRTY' ? 'warning' : undefined}
        onPress={() => setIsOpen(true)}
        actions={
          <IfCan right="housekeeping.edit">
            <NextStep room={room} />
          </IfCan>
        }
      >
        <Row gap={3} justify="space-between" align="flex-start">
          <Stack isGrowing>
            <Txt size="xl" weight="semibold" isNumeric>
              {number}
            </Txt>
            <Txt size="sm" tone="inkMuted">
              {floor ? t('house.floorType', { type, floor }) : type}
            </Txt>
          </Stack>
          <Badge tone={TONES[condition]} label={t(`condition.${condition}`)} />
        </Row>
        <RoomFacts room={room} />
      </Card>
      <RoomMenu room={room} isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}

function RoomFacts({ room }: { room: CleaningRoom }) {
  const t = useTranslations('hotel.house');
  return (
    <Stack gap={1}>
      <Txt>{t(`occupancy.${room.occupancy}`)}</Txt>
      {room.kind ? <Txt size="sm">{t(`kinds.${room.kind}`)}</Txt> : null}
      {room.isWanted ? (
        <Txt size="sm" weight="medium" tone="warning">
          {t('wantedToday')}
        </Txt>
      ) : null}
      {room.assignedTo ? (
        <Txt size="sm" tone="inkMuted">
          {t('givenTo', { name: room.assignedTo })}
        </Txt>
      ) : null}
      {room.note ? <Txt size="sm">{room.note}</Txt> : null}
    </Stack>
  );
}

function NextStep({ room: { roomId, number, condition } }: { room: CleaningRoom }) {
  const t = useTranslations('hotel.house');
  const set = useSetCondition();
  const { run } = useMutationFeedback();
  const next = nextCondition(condition);
  if (!next) return null;
  const save = () => {
    const task = set.mutateAsync({ id: roomId, condition: next });
    void run(task, t('changed', { room: number }));
  };
  return (
    <Button
      isWide
      variant={next === 'INSPECTED' ? 'secondary' : 'primary'}
      label={t(`mark.${next}`)}
      isLoading={set.isPending}
      onPress={save}
    />
  );
}
