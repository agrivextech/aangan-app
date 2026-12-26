import { useState } from 'react';
import { useFormatter, useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { Panel } from '@/components/ui/panel';
import { Row, Stack } from '@/components/ui/stack';
import { TextField } from '@/components/ui/text-field';
import { Txt } from '@/components/ui/txt';
import { useCan } from '@/features/auth';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useCloseRequest } from '../../api/use-desk';
import type { StayRequest } from '../../types';

/** Something a guest asked for from the link in their booking. */
export function RequestCard({ request }: { request: StayRequest }) {
  const house = useTranslations('hotel.house');
  const format = useFormatter();
  const what = useWhat(request);
  const can = useCan();
  const asked = format.dateTime(new Date(request.createdAt), {
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
  return (
    <Panel>
      <Stack gap={3} pad={4}>
        <Row gap={3} align="flex-start" justify="space-between">
          <Stack isGrowing>
            <Txt size="md" weight="semibold">
              {what}
            </Txt>
            <Txt size="sm" tone="inkMuted">
              {[request.guest, asked].join(', ')}
            </Txt>
          </Stack>
          {request.room ? (
            <Txt
              size="lg"
              weight="semibold"
              accessibilityLabel={house('roomTitle', { room: request.room })}
            >
              {request.room}
            </Txt>
          ) : null}
        </Row>
        {request.note ? <Txt>{request.note}</Txt> : null}
        {can('stay_request.edit') ? <RequestActions request={request} what={what} /> : null}
      </Stack>
    </Panel>
  );
}

function useWhat({ kind, service, quantity }: StayRequest): string {
  const t = useTranslations('hotel.requests');
  return service ? t('service', { count: quantity, name: service }) : t(`kinds.${kind}`);
}

interface RequestActionsProps {
  request: StayRequest;
  what: string;
}

function RequestActions({ request: { id }, what }: RequestActionsProps) {
  const t = useTranslations('hotel.requests');
  const close = useCloseRequest();
  const { run } = useMutationFeedback();
  const [isRefusing, setIsRefusing] = useState(false);
  return (
    <Row gap={2}>
      <Button isWide variant="secondary" label={t('refuse')} onPress={() => setIsRefusing(true)} />
      <Button
        isWide
        label={t('markDone')}
        isLoading={close.isPending}
        onPress={() => void run(close.mutateAsync({ id, status: 'DONE' }), t('done'))}
      />
      {isRefusing ? <RefuseSheet id={id} what={what} onClose={() => setIsRefusing(false)} /> : null}
    </Row>
  );
}

function RefuseSheet({ id, what, onClose }: { id: string; what: string; onClose: () => void }) {
  const t = useTranslations('hotel.requests');
  const close = useCloseRequest();
  const { run } = useMutationFeedback();
  const [answer, setAnswer] = useState('');
  const submit = async () => {
    const task = close.mutateAsync({ id, status: 'REFUSED', answer: answer.trim() });
    if (await run(task, t('refused'))) onClose();
  };
  return (
    <ConfirmSheet
      isOpen
      isDanger
      onClose={onClose}
      title={t('refuseTitle', { what })}
      description={t('refuseAbout')}
      confirmLabel={t('refuse')}
      isDisabled={!answer.trim()}
      isPending={close.isPending}
      onConfirm={() => void submit()}
    >
      <TextField label={t('answer')} value={answer} onChange={setAnswer} />
    </ConfirmSheet>
  );
}
