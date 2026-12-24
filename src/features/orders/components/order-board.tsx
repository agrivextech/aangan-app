import type { ReactElement } from 'react';
import { RefreshControl, SectionList, View } from 'react-native';
import { CARD_WIDTH } from '@/components/ui/card-list';
import { Row } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useColumnCount } from '@/hooks/use-content-width';
import { usePullRefresh } from '@/hooks/use-pull-refresh';
import { rowsOf } from '@/lib/utils/columns';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import type { OrderSection } from '../lib/sections';
import type { Order } from '../types';

export interface OrderBoardProps<K extends string> {
  sections: OrderSection<K>[];
  titleOf: (key: K) => string;
  renderCard: (order: Order, key: K) => ReactElement;
  empty: ReactElement;
  refetch: () => Promise<unknown>;
}

/** Orders grouped by what has to happen to them next. */
export function OrderBoard<K extends string>(props: OrderBoardProps<K>) {
  const colors = useColors();
  const columns = useColumnCount(CARD_WIDTH);
  const pull = usePullRefresh(props.refetch);
  return (
    <SectionList
      sections={props.sections.map(({ key, orders }) => ({
        key,
        count: orders.length,
        data: rowsOf(orders, columns),
      }))}
      keyExtractor={(row) => row[0]?.id ?? ''}
      stickySectionHeadersEnabled={false}
      renderSectionHeader={({ section }) => (
        <SectionTitle title={props.titleOf(section.key as K)} count={section.count} />
      )}
      renderItem={({ item: row, section }) => (
        <CardRow
          orders={row}
          columns={columns}
          renderCard={(order) => props.renderCard(order, section.key as K)}
        />
      )}
      ItemSeparatorComponent={Gap}
      ListEmptyComponent={props.empty}
      contentContainerStyle={{ paddingHorizontal: space(4), paddingBottom: space(4) }}
      refreshControl={
        <RefreshControl
          refreshing={pull.isRefreshing}
          onRefresh={pull.onRefresh}
          colors={[colors.brand]}
        />
      }
    />
  );
}

function SectionTitle({ title, count }: { title: string; count: number }) {
  return (
    <Row gap={2} style={{ paddingTop: space(4), paddingBottom: space(2) }}>
      <Txt size="md" weight="semibold" accessibilityRole="header">
        {title}
      </Txt>
      <Txt tone="inkMuted" isNumeric>
        {count}
      </Txt>
    </Row>
  );
}

interface CardRowProps {
  orders: Order[];
  columns: number;
  renderCard: (order: Order) => ReactElement;
}

function CardRow({ orders, columns, renderCard }: CardRowProps) {
  return (
    <Row align="stretch" style={{ marginHorizontal: -HALF_GAP }}>
      {orders.map((order) => (
        <View key={order.id} style={{ width: `${100 / columns}%`, paddingHorizontal: HALF_GAP }}>
          {renderCard(order)}
        </View>
      ))}
    </Row>
  );
}

const HALF_GAP = space(1.25);
const Gap = () => <Row style={{ height: space(2.5) }} />;
