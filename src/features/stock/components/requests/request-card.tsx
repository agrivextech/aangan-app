import { useState } from 'react';
import { useFormatter, useTranslations } from 'use-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/panel';
import { FactRow } from '@/components/ui/fact-row';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { formatQuantity } from '@/lib/format/quantity';
import { useCancelRequest } from '../../api/use-requests';
import type { StockRequest } from '../../types';
import { ArrivalSheet } from './arrival-sheet';

const TONE = {
  OPEN: 'warning',
  SENT: 'brand',
  RECEIVED: 'success',
  DECLINED: 'danger',
  CANCELLED: 'neutral',
} as const;

export function RequestCard({ request }: { request: StockRequest }) {
  const t = useTranslations('stock.requests');
  const format = useFormatter();
  const at = format.dateTime(new Date(request.createdAt), {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const said = request.reason ?? request.note;
  return (
    <Panel>
      <Stack gap={3} pad={4}>
        <Row gap={3} align="flex-start">
          <Stack isGrowing>
            <Txt size="md" weight="semibold">
              {t(request.centralKitchen ? 'forFrom' : 'for', {
                store: request.store,
                kitchen: request.centralKitchen ?? '',
              })}
            </Txt>
            <Txt size="sm" tone="inkMuted">
              {t('askedBy', { name: request.requestedBy, at })}
            </Txt>
          </Stack>
          <Badge tone={TONE[request.status]} label={t(`statuses.${request.status}`)} />
        </Row>
        {request.lines.map((line) => (
          <FactRow key={line.stockItemId} label={line.name}>
            <Amounts line={line} />
          </FactRow>
        ))}
        {said ? <Txt tone="inkMuted">{said}</Txt> : null}
        <CardAction request={request} />
      </Stack>
    </Panel>
  );
}

function Amounts({ line }: { line: StockRequest['lines'][number] }) {
  const t = useTranslations('stock.requests');
  const asked = formatQuantity(line.quantity, line.unit);
  if (line.sent === null || line.sent === line.quantity) return <Txt isNumeric>{asked}</Txt>;
  return (
    <Txt isNumeric tone="warning">
      {t('sentOf', { sent: formatQuantity(line.sent, line.unit), asked })}
    </Txt>
  );
}

function CardAction({ request }: { request: StockRequest }) {
  const t = useTranslations('stock.requests');
  const cancel = useCancelRequest();
  const { run } = useMutationFeedback();
  const [isArriving, setIsArriving] = useState(false);
  if (request.status === 'OPEN')
    return (
      <Button
        variant="secondary"
        label={t('cancel')}
        isLoading={cancel.isPending}
        onPress={() => void run(cancel.mutateAsync(request.id), t('cancelled'))}
      />
    );
  if (request.status !== 'SENT') return null;
  return (
    <>
      <Button label={t('arrived')} onPress={() => setIsArriving(true)} />
      {isArriving ? <ArrivalSheet request={request} onClose={() => setIsArriving(false)} /> : null}
    </>
  );
}
