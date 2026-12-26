import { CircleCheck, ReceiptText, Send } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTranslations } from 'use-intl';
import { ScreenFooter } from '@/components/layout/screen';
import { Amount } from '@/components/ui/amount';
import { Button } from '@/components/ui/button';
import { Row } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { IfCan, useCan } from '@/features/auth';
import { ApprovalBar } from '@/features/guest-requests';
import { billPath } from '@/features/orders';
import { useColors } from '@/theme/use-colors';
import type { OrderTicket } from '../../api/use-order-ticket';
import { HeldCourses } from './held-courses';

export function SendBar({ ticket }: { ticket: OrderTicket }) {
  const t = useTranslations('order.ticket');
  const { order, isEditable, canChange, lines, type } = ticket;
  return (
    <ScreenFooter>
      <Row justify="space-between">
        <Txt tone="inkMuted">{t('subtotal')}</Txt>
        <Amount paisa={ticket.total} size="xl" weight="semibold" />
      </Row>
      {order && canChange ? <HeldCourses order={order} /> : null}
      <TicketActions ticket={ticket} />
      {type === 'DINE_IN' && isEditable && lines.length > 0 && order ? (
        <Txt size="sm" tone="inkMuted">
          {t('sendBeforeBill')}
        </Txt>
      ) : null}
    </ScreenFooter>
  );
}

function TicketActions({ ticket }: { ticket: OrderTicket }) {
  const can = useCan();
  const { order } = ticket;
  if (order?.status === 'CLOSED') return <PaidNote />;
  if (order?.status === 'PENDING_APPROVAL')
    return (
      <IfCan right="order.edit">
        <ApprovalBar order={order} />
      </IfCan>
    );
  if (!ticket.canAdd) {
    return (
      <Row>
        <BillButton ticket={ticket} isMain />
      </Row>
    );
  }
  const paysFirst = ticket.type !== 'DINE_IN' && ticket.waiting > 0 && can('bill.create');
  return paysFirst ? <CounterSend ticket={ticket} /> : <TableSend ticket={ticket} />;
}

function PaidNote() {
  const t = useTranslations('order.ticket');
  const colors = useColors();
  return (
    <Row gap={2}>
      <CircleCheck size={20} color={colors.success} />
      <Txt weight="semibold" tone="success">
        {t('paid')}
      </Txt>
    </Row>
  );
}

/** A table orders first and pays at the end; the kitchen gets each round as it comes. */
function TableSend({ ticket }: { ticket: OrderTicket }) {
  const t = useTranslations('order.ticket');
  const can = useCan();
  const hasNew = ticket.waiting > 0;
  if (!hasNew && ticket.order && can('bill.create')) {
    return (
      <Row>
        <BillButton ticket={ticket} isMain />
      </Row>
    );
  }
  return (
    <Row gap={2}>
      <BillButton ticket={ticket} isMain={false} />
      <Button
        isWide
        size="lg"
        icon={Send}
        variant={hasNew ? 'primary' : 'secondary'}
        label={hasNew ? t('sendCount', { count: ticket.waiting }) : t('send')}
        isDisabled={!hasNew}
        isLoading={ticket.isSending}
        onPress={() => void ticket.send('home')}
      />
    </Row>
  );
}

/** At the counter most guests pay as they order, so that is the main button. */
function CounterSend({ ticket }: { ticket: OrderTicket }) {
  const t = useTranslations('order.ticket');
  return (
    <Row gap={2}>
      <Button
        isWide
        size="lg"
        variant="secondary"
        label={t('sendPayLater')}
        isDisabled={ticket.isSending}
        onPress={() => void ticket.send('home')}
      />
      <Button
        isWide
        size="lg"
        label={t('sendAndPay')}
        isLoading={ticket.isSending}
        onPress={() => void ticket.send('pay')}
      />
    </Row>
  );
}

/** Billing needs every pick sent first, so nothing reaches the bill that the kitchen never saw. */
function BillButton({ ticket, isMain }: { ticket: OrderTicket; isMain: boolean }) {
  const t = useTranslations('order.ticket');
  const can = useCan();
  const router = useRouter();
  const { order } = ticket;
  if (!order || !can('bill.create')) return null;
  return (
    <Button
      size="lg"
      isWide={isMain}
      icon={ReceiptText}
      variant={isMain ? 'primary' : 'secondary'}
      label={ticket.isEditable ? t('bill') : t('takePayment')}
      isDisabled={ticket.lines.length > 0}
      onPress={() => router.push(billPath(order.id))}
    />
  );
}
