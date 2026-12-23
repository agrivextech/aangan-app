import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Sheet } from '@/components/ui/sheet';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { printKotsHere } from '@/features/printing';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useLocalName } from '@/i18n/use-local-name';
import { useReprintKot } from '../../api/use-order-actions';
import { ticketsOf, type KitchenTicket } from '../../lib/kitchen-tickets';
import type { OrderSheetProps } from '../../types';

/** Prints a kitchen ticket again, such as when the first slip jammed or got lost. */
export function ReprintSheet({ order, onClose }: OrderSheetProps) {
  const t = useTranslations('order.actions.reprint');
  return (
    <Sheet isOpen onClose={onClose} title={t('title')} description={t('description')}>
      {ticketsOf(order.items).map((ticket, index) => (
        <TicketRow key={ticket.kotId} {...ticket} index={index + 1} />
      ))}
    </Sheet>
  );
}

function TicketRow({ kotId, items, index }: KitchenTicket & { index: number }) {
  const t = useTranslations('order.actions.reprint');
  const localName = useLocalName();
  const reprint = useReprintKot();
  const { run } = useMutationFeedback();
  const print = () =>
    run(
      reprint.mutateAsync(kotId).then((kot) => printKotsHere([kot])),
      t('done'),
    );
  return (
    <Row gap={3}>
      <Stack isGrowing>
        <Txt weight="medium">{t('ticket', { index })}</Txt>
        <Txt size="sm" tone="inkMuted">
          {items.map((line) => `${line.quantity}x ${localName(line)}`).join(', ')}
        </Txt>
      </Stack>
      <Button
        variant="secondary"
        label={t('print')}
        isLoading={reprint.isPending}
        onPress={() => void print()}
      />
    </Row>
  );
}
