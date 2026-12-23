import { Bike, MapPin, Store, type LucideIcon } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTranslations } from 'use-intl';
import { Amount } from '@/components/ui/amount';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { PhoneLink } from '@/components/ui/phone-link';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { WantedTime } from '@/components/ui/wanted-time';
import { ReviewButton } from '@/features/guest-requests';
import {
  itemCount,
  kitchenProgress,
  needsAnswer,
  OpenTime,
  type Order,
  orderPath,
  PaymentBadge,
} from '@/features/orders';
import { useColors } from '@/theme/use-colors';
import { usePartnerName, useRiderName } from '../api/use-delivery-data';
import type { DeliveryStage } from '../lib/stages';
import { CardActions, type CardHandlers } from './card-actions';

export interface DeliveryCardProps extends CardHandlers {
  order: Order;
  stage: DeliveryStage;
}

/** Where it is going leads the card: that is what the rider and the cashier both check. */
export function DeliveryCard({ order, stage, ...handlers }: DeliveryCardProps) {
  const t = useTranslations('delivery');
  const to = useTranslations('orders');
  const router = useRouter();
  const isReady = stage === 'toSend' && kitchenProgress(order) === 'ready';
  return (
    <Card
      label={to('number', { number: order.number })}
      edge={stage === 'failed' ? 'danger' : isReady ? 'success' : undefined}
      onPress={() => router.push(orderPath(order.id))}
      actions={
        needsAnswer(order) ? (
          <ReviewButton orderId={order.id} />
        ) : (
          <CardActions order={order} stage={stage} {...handlers} />
        )
      }
    >
      <Row justify="space-between">
        <Txt size="display" weight="semibold" isNumeric>
          {order.number}
        </Txt>
        <Stack align="flex-end">
          <Amount paisa={order.subtotal + order.deliveryCharge} weight="semibold" size="md" />
          <Txt size="sm" tone="inkMuted">
            {t('items', { count: itemCount(order) })}
          </Txt>
        </Stack>
      </Row>
      <Destination order={order} />
      <CardStatus order={order} stage={stage} />
    </Card>
  );
}

function Destination({ order }: { order: Order }) {
  const t = useTranslations('delivery');
  const partner = usePartnerName(order.deliveryPartnerId);
  const ref = order.partnerOrderRef;
  return (
    <Stack gap={1.5}>
      {order.contactName ? <Txt weight="medium">{order.contactName}</Txt> : null}
      <WantedTime at={order.wantedFor} />
      {partner ? (
        <Fact icon={Store} text={ref ? t('partnerRef', { partner, ref }) : partner} />
      ) : null}
      {order.deliveryAddress ? <Fact icon={MapPin} text={order.deliveryAddress} /> : null}
      {order.deliveryPhone ? <PhoneLink phone={order.deliveryPhone} /> : null}
    </Stack>
  );
}

function CardStatus({ order, stage }: { order: Order; stage: DeliveryStage }) {
  const t = useTranslations('delivery');
  const rider = useRiderName(order.riderId);
  const kitchen = kitchenProgress(order);
  return (
    <Row gap={2} isWrapped>
      {stage === 'toSend' ? (
        <Badge tone={kitchen === 'ready' ? 'success' : 'neutral'} label={t(`kitchen.${kitchen}`)} />
      ) : null}
      <PaymentBadge order={order} />
      {rider && stage !== 'toSend' ? <Fact icon={Bike} text={rider} /> : null}
      <Row justify="flex-end" isGrowing>
        <OpenTime openedAt={order.openedAt} />
      </Row>
    </Row>
  );
}

function Fact({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  const colors = useColors();
  return (
    <Row gap={1.5} align="flex-start">
      <Icon size={16} color={colors.inkMuted} style={{ marginTop: 3 }} />
      <Txt style={{ flexShrink: 1 }}>{text}</Txt>
    </Row>
  );
}
