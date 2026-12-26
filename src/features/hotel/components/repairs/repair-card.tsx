import { IfCan } from '@/features/auth';
import { useState } from 'react';
import { useFormatter, useTranslations } from 'use-intl';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { Panel } from '@/components/ui/panel';
import { Row, Stack } from '@/components/ui/stack';
import { TextField } from '@/components/ui/text-field';
import { Txt } from '@/components/ui/txt';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useFinishRepair, useStartRepair } from '../../api/use-house';
import type { Repair, RepairPriority } from '../../types';
import { RepairPhotos } from './repair-photos';

const TONES: Record<RepairPriority, BadgeTone> = {
  LOW: 'neutral',
  NORMAL: 'neutral',
  HIGH: 'warning',
  URGENT: 'danger',
};

export function RepairCard({ repair }: { repair: Repair }) {
  const t = useTranslations('hotel.repairs');
  return (
    <Panel>
      <Stack gap={3} pad={4}>
        <Row gap={3} align="flex-start" justify="space-between">
          <Stack isGrowing>
            <Txt size="md" weight="semibold">
              {repair.title}
            </Txt>
            <RepairFacts repair={repair} />
          </Stack>
          <Badge tone={TONES[repair.priority]} label={t(`priorities.${repair.priority}`)} />
        </Row>
        {repair.detail ? <Txt>{repair.detail}</Txt> : null}
        <RepairPhotos ids={repair.imageIds} />
        <IfCan right="repair.edit">
          <RepairActions repair={repair} />
        </IfCan>
      </Stack>
    </Panel>
  );
}

function RepairFacts({ repair }: { repair: Repair }) {
  const t = useTranslations('hotel.repairs');
  const house = useTranslations('hotel.house');
  const format = useFormatter();
  const spot = repair.room ? house('roomTitle', { room: repair.room }) : repair.place;
  const asked = format.dateTime(new Date(repair.createdAt), { dateStyle: 'medium' });
  return (
    <>
      <Txt size="sm" tone="inkMuted">
        {[spot, asked].filter(Boolean).join(', ')}
      </Txt>
      <Txt size="sm" tone="inkMuted">
        {[
          t(`statuses.${repair.status}`),
          repair.assignedTo,
          repair.isRoomClosed ? t('roomClosed') : null,
        ]
          .filter(Boolean)
          .join(', ')}
      </Txt>
    </>
  );
}

function RepairActions({ repair }: { repair: Repair }) {
  const t = useTranslations('hotel.repairs');
  const start = useStartRepair();
  const { run } = useMutationFeedback();
  const [isFinishing, setIsFinishing] = useState(false);
  return (
    <Row gap={2}>
      {repair.status === 'OPEN' ? (
        <Button
          isWide
          variant="secondary"
          label={t('start')}
          isLoading={start.isPending}
          onPress={() => void run(start.mutateAsync(repair.id), t('started'))}
        />
      ) : null}
      <Button isWide label={t('finish')} onPress={() => setIsFinishing(true)} />
      {isFinishing ? <FinishSheet repair={repair} onClose={() => setIsFinishing(false)} /> : null}
    </Row>
  );
}

function FinishSheet({ repair, onClose }: { repair: Repair; onClose: () => void }) {
  const t = useTranslations('hotel.repairs');
  const [note, setNote] = useState('');
  const finish = useFinishRepair();
  const { run } = useMutationFeedback();
  const submit = async () => {
    const task = finish.mutateAsync({ id: repair.id, note: note.trim() || undefined });
    if (await run(task, t('finished'))) onClose();
  };
  return (
    <ConfirmSheet
      isOpen
      onClose={onClose}
      title={t('finishTitle', { title: repair.title })}
      description={repair.isRoomClosed ? t('finishOpens') : undefined}
      confirmLabel={t('finish')}
      isPending={finish.isPending}
      onConfirm={() => void submit()}
    >
      <TextField isOptional label={t('doneNote')} value={note} onChange={setNote} />
    </ConfirmSheet>
  );
}
