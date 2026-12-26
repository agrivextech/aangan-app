import { useCan } from '@/features/auth';
import { useRouter } from 'expo-router';
import { Users } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useTranslations } from 'use-intl';
import { Amount } from '@/components/ui/amount';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { newTableOrderPath, orderPath, type Order, useOpenTime } from '@/features/orders';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import type { Table } from '../types';
import { TABLE_LOOKS } from './table-status';

export interface TableTileProps {
  table: Table;
  orders: Order[];
  flag?: ReactNode;
  onClean: (table: Table) => void;
}

/** A free table starts an order, a busy one opens it, a table being cleaned can be marked ready. */
export function TableTile({ table, orders, flag, onClean }: TableTileProps) {
  const colors = useColors();
  const router = useRouter();
  const [order] = orders;
  const look = TABLE_LOOKS[table.status];
  const can = useCan();
  const isCleaning = table.status === 'CLEANING';
  const canOpen = isCleaning ? can('order.edit') : !!order || can('order.add');
  const open = () =>
    isCleaning
      ? onClean(table)
      : router.push(order ? orderPath(order.id) : newTableOrderPath(table.id));
  return (
    <Pressable
      accessibilityRole="button"
      onPress={open}
      disabled={!canOpen}
      style={({ pressed }) => [
        styles.tile,
        {
          backgroundColor: colors[look.fill],
          borderColor: colors[look.border],
          borderStyle: look.borderStyle,
        },
        pressed && styles.pressed,
      ]}
    >
      <Row align="flex-start" justify="space-between" gap={2}>
        <Txt size="xl" weight="semibold" numberOfLines={1} style={styles.name}>
          {table.name}
        </Txt>
        {flag ?? <Seats count={table.seats} />}
      </Row>
      <TileStatus table={table} order={order} extra={orders.length - 1} />
    </Pressable>
  );
}

function Seats({ count }: { count: number }) {
  const colors = useColors();
  return (
    <Row gap={1}>
      <Users size={15} color={colors.inkMuted} />
      <Txt size="sm" tone="inkMuted" isNumeric>
        {count}
      </Txt>
    </Row>
  );
}

interface TileStatusProps {
  table: Table;
  order: Order | undefined;
  extra: number;
}

function TileStatus({ table, order, extra }: TileStatusProps) {
  const t = useTranslations('tables');
  const status = (
    <Txt size="sm" tone="inkMuted" numberOfLines={1}>
      {order && table.status !== 'BILLED' ? (
        <OpenFor since={order.openedAt} />
      ) : (
        t(`status.${table.status}`)
      )}
      {order && extra > 0 ? ` ${t('moreOrders', { count: extra })}` : null}
    </Txt>
  );
  if (!order) return status;
  return (
    <Stack>
      <Amount paisa={order.subtotal} weight="semibold" size="md" />
      {status}
    </Stack>
  );
}

/** Ticks once a minute. */
function OpenFor({ since }: { since: string }) {
  return useOpenTime(since).label;
}

const styles = StyleSheet.create({
  tile: {
    height: 122,
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderRadius: radius.md,
    padding: space(3),
  },
  name: { flexShrink: 1 },
  pressed: { opacity: 0.7 },
});
