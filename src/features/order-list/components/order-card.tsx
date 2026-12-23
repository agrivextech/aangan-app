import { LayoutGrid, ShoppingBag, Store, Truck } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { useFormatter, useTranslations } from 'use-intl';
import { Amount } from '@/components/ui/amount';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Dot } from '@/components/ui/dot';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import {
  itemCount,
  liveLines,
  type Order,
  type OrderLine,
  orderPath,
  useOpenTime,
} from '@/features/orders';
import { useLocalName } from '@/i18n/use-local-name';
import type { ColorName } from '@/theme/colors';
import { useColors } from '@/theme/use-colors';

const SHOWN_LINES = 4;
/** Past these, the open time turns amber, then red, so slow tables stand out. */
const SLOW_MINUTES = 30;
const LATE_MINUTES = 60;

const TYPE_ICONS = { DINE_IN: LayoutGrid, TAKEAWAY: ShoppingBag, DELIVERY: Truck };

const STATUS_TONES: Record<Order['status'], BadgeTone> = {
  PENDING_APPROVAL: 'brand',
  OPEN: 'neutral',
  BILLED: 'warning',
  CLOSED: 'success',
  CANCELLED: 'danger',
};

const LINE_DOTS: Record<OrderLine['status'], ColorName> = {
  PENDING: 'inkFaint',
  HELD: 'inkFaint',
  SENT: 'warning',
  PREPARING: 'warning',
  READY: 'success',
  SERVED: 'brand',
  CANCELLED: 'danger',
};

export interface OrderCardProps {
  order: Order;
  place: string;
}

/** What was ordered, how far the kitchen is and how long it has run. */
export function OpenOrderCard({ order, place }: OrderCardProps) {
  return (
    <CardFrame order={order} place={place} aside={<OpenFor order={order} />}>
      <CardLines lines={liveLines(order)} />
    </CardFrame>
  );
}

export function DoneOrderCard({ order, place }: OrderCardProps) {
  const t = useTranslations('orders');
  return (
    <CardFrame
      order={order}
      place={place}
      aside={<Badge tone={STATUS_TONES[order.status]} label={t(`status.${order.status}`)} />}
    />
  );
}

interface CardFrameProps extends OrderCardProps {
  aside: ReactNode;
  children?: ReactNode;
}

function CardFrame({ order, place, aside, children }: CardFrameProps) {
  const t = useTranslations('orders');
  const router = useRouter();
  const colors = useColors();
  const format = useFormatter();
  const Icon = order.deliveryPartnerId ? Store : TYPE_ICONS[order.type];
  const openedAt = format.dateTime(new Date(order.openedAt), {
    hour: 'numeric',
    minute: '2-digit',
  });
  return (
    <Card
      label={`${t('number', { number: order.number })}, ${place}`}
      onPress={() => router.push(orderPath(order.id))}
    >
      <Row gap={2} align="flex-start">
        <Icon size={18} color={colors.inkMuted} style={{ marginTop: 3 }} />
        <Stack isGrowing>
          <Txt size="md" weight="semibold" numberOfLines={1}>
            {place}
          </Txt>
          <Txt size="sm" tone="inkMuted">
            {`${t('number', { number: order.number })}, ${openedAt}`}
          </Txt>
        </Stack>
        {aside}
      </Row>
      {children}
      <Row justify="space-between">
        <Txt size="sm" tone="inkMuted">
          {t('items', { count: itemCount(order) })}
        </Txt>
        <Amount paisa={order.subtotal + order.deliveryCharge} weight="semibold" />
      </Row>
    </Card>
  );
}

function OpenFor({ order }: { order: Order }) {
  const t = useTranslations('orders');
  const { minutes, label } = useOpenTime(order.openedAt);
  if (order.status !== 'OPEN') {
    return <Badge tone={STATUS_TONES[order.status]} label={t(`status.${order.status}`)} />;
  }
  const tone = minutes >= LATE_MINUTES ? 'danger' : minutes >= SLOW_MINUTES ? 'warning' : 'success';
  return (
    <Txt size="sm" weight="medium" tone={tone} isNumeric>
      {label}
    </Txt>
  );
}

function CardLines({ lines }: { lines: OrderLine[] }) {
  const t = useTranslations('orders');
  const ts = useTranslations('order.ticket.status');
  const localName = useLocalName();
  if (!lines.length) return <Txt tone="inkMuted">{t('noItems')}</Txt>;
  const hidden = lines.length - SHOWN_LINES;
  return (
    <Stack gap={1}>
      {lines.slice(0, SHOWN_LINES).map((line) => (
        <Row key={line.id} gap={2}>
          <Dot tone={LINE_DOTS[line.status]} />
          <Txt numberOfLines={1} style={{ flex: 1 }}>
            {`${line.quantity}x ${localName(line)}`}
          </Txt>
          <Txt size="sm" tone="inkMuted">
            {ts(line.status)}
          </Txt>
        </Row>
      ))}
      {hidden > 0 ? (
        <Txt size="sm" tone="inkMuted">
          {t('moreLines', { count: hidden })}
        </Txt>
      ) : null}
    </Stack>
  );
}
