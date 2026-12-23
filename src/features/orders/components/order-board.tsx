import type { ReactElement } from 'react';
import { RefreshControl, SectionList } from 'react-native';
import { Row } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { usePullRefresh } from '@/hooks/use-pull-refresh';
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
  const pull = usePullRefresh(props.refetch);
  return (
    <SectionList
      sections={props.sections.map(({ key, orders }) => ({ key, data: orders }))}
      keyExtractor={(order) => order.id}
      stickySectionHeadersEnabled={false}
      renderSectionHeader={({ section }) => (
        <Row gap={2} style={{ paddingTop: space(4), paddingBottom: space(2) }}>
          <Txt size="md" weight="semibold" accessibilityRole="header">
            {props.titleOf(section.key as K)}
          </Txt>
          <Txt tone="inkMuted" isNumeric>
            {section.data.length}
          </Txt>
        </Row>
      )}
      renderItem={({ item, section }) => props.renderCard(item, section.key as K)}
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

const Gap = () => <Row style={{ height: space(2.5) }} />;
