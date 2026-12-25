import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { orderPath } from '@/features/orders';
import { useTableLabel } from '@/features/tables';
import { useMinutesSince } from '@/hooks/use-minutes-since';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { useResolveCall } from '../api/use-table-calls';
import type { CallRequest, GuestRequest, OrderRequest } from '../lib/requests';
import { BookingRow } from './booking-row';

export interface RequestRowProps {
  request: GuestRequest;
  onOpenOrder: () => void;
}

export function RequestRow({ request, onOpenOrder }: RequestRowProps) {
  if (request.kind === 'booking') return <BookingRow request={request} />;
  if ('order' in request) return <OrderRow request={request} onOpenOrder={onOpenOrder} />;
  return <CallRow request={request} />;
}

interface RowLayoutProps {
  who: string;
  what: string;
  since: string;
  children: ReactNode;
}

function RowLayout({ who, what, since, children }: RowLayoutProps) {
  const t = useTranslations('guestRequests');
  const colors = useColors();
  const minutes = useMinutesSince(since);
  return (
    <Row gap={3} style={[styles.row, { borderColor: colors.line }]}>
      <Stack isGrowing>
        <Txt size="md" weight="semibold">
          {who}
        </Txt>
        <Txt size="sm" tone="inkMuted">
          {`${what}, ${t('ago', { minutes })}`}
        </Txt>
      </Stack>
      {children}
    </Row>
  );
}

function OrderRow({ request, onOpenOrder }: { request: OrderRequest; onOpenOrder: () => void }) {
  const t = useTranslations('guestRequests');
  const router = useRouter();
  const { kind, order, count, tableIds, since } = request;
  const table = useTableLabel(tableIds);
  const toCheck = kind !== 'added';
  const open = () => {
    onOpenOrder();
    router.push(orderPath(order.id));
  };
  return (
    <RowLayout
      who={order.contactName ?? (table || t('orderNumber', { number: order.number }))}
      what={t(`kind.${kind}`, { count, type: order.type, number: order.number })}
      since={since}
    >
      <Button
        variant={toCheck ? 'primary' : 'secondary'}
        label={t(toCheck ? 'review' : 'openOrder')}
        onPress={open}
      />
    </RowLayout>
  );
}

function CallRow({ request }: { request: CallRequest }) {
  const t = useTranslations('guestRequests');
  const table = useTableLabel(request.tableIds);
  const resolve = useResolveCall();
  const { run } = useMutationFeedback();
  return (
    <RowLayout who={table || t('noTable')} what={t(`kind.${request.kind}`)} since={request.since}>
      <Button
        variant="secondary"
        label={t('done')}
        isLoading={resolve.isPending}
        onPress={() => void run(resolve.mutateAsync(request.call.id), t('answered'))}
      />
    </RowLayout>
  );
}

const styles = StyleSheet.create({
  row: { borderWidth: 1, borderRadius: radius.md, padding: space(3) },
});
