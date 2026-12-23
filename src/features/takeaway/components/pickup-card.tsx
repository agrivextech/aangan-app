import { HandPlatter, ReceiptText } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTranslations } from 'use-intl';
import { Amount } from '@/components/ui/amount';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { WantedTime } from '@/components/ui/wanted-time';
import { useCan } from '@/features/auth';
import { ReviewButton } from '@/features/guest-requests';
import {
  billPath,
  canHandOver,
  kitchenProgress,
  liveLines,
  needsAnswer,
  OpenTime,
  type Order,
  orderPath,
  PaymentBadge,
  paymentProgress,
  useHandOver,
} from '@/features/orders';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useLocalName } from '@/i18n/use-local-name';

const SHOWN_LINES = 3;

/** The number is what the counter calls out, so it is the biggest thing on the card. */
export function PickupCard({ order, isReady }: { order: Order; isReady: boolean }) {
  const t = useTranslations('orders');
  const router = useRouter();
  return (
    <Card
      label={t('number', { number: order.number })}
      edge={isReady ? 'success' : undefined}
      onPress={() => router.push(orderPath(order.id))}
      actions={
        needsAnswer(order) ? <ReviewButton orderId={order.id} /> : <CardActions order={order} />
      }
    >
      <Row justify="space-between">
        <Txt size="display" weight="semibold" isNumeric>
          {order.number}
        </Txt>
        <Amount paisa={order.subtotal} weight="semibold" size="md" />
      </Row>
      {order.contactName ? <Txt weight="medium">{order.contactName}</Txt> : null}
      <WantedTime at={order.wantedFor} />
      <ItemSummary order={order} />
      <Row justify="space-between">
        <PaymentBadge order={order} />
        <OpenTime openedAt={order.openedAt} />
      </Row>
    </Card>
  );
}

function ItemSummary({ order }: { order: Order }) {
  const t = useTranslations('takeaway');
  const localName = useLocalName();
  const lines = liveLines(order);
  const rest = lines.length - SHOWN_LINES;
  return (
    <Stack>
      {lines.slice(0, SHOWN_LINES).map((line) => (
        <Txt key={line.id} tone="inkMuted" numberOfLines={1}>
          {t('line', { quantity: line.quantity, name: localName(line) })}
        </Txt>
      ))}
      {rest > 0 ? (
        <Txt size="sm" tone="inkMuted">
          {t('moreItems', { count: rest })}
        </Txt>
      ) : null}
    </Stack>
  );
}

function CardActions({ order }: { order: Order }) {
  const t = useTranslations('takeaway');
  const can = useCan();
  const router = useRouter();
  const handOver = useHandOver();
  const { run } = useMutationFeedback();
  const showPay = paymentProgress(order) !== 'paid' && can('bill.create');
  const showHandOver = canHandOver(order) && can('order.take');
  return (
    <>
      {showPay ? (
        <Button
          isWide
          variant="secondary"
          icon={ReceiptText}
          label={t('takePayment')}
          onPress={() => router.push(billPath(order.id))}
        />
      ) : null}
      {showHandOver ? (
        <Button
          isWide
          icon={HandPlatter}
          variant={kitchenProgress(order) === 'ready' ? 'primary' : 'secondary'}
          label={t('handOver')}
          isLoading={handOver.isPending}
          onPress={() =>
            void run(handOver.mutateAsync(order.id), t('handedOver', { number: order.number }))
          }
        />
      ) : null}
    </>
  );
}
