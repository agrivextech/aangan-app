import type { ReactElement } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';
import { useColumnCount } from '@/hooks/use-content-width';
import { usePullRefresh } from '@/hooks/use-pull-refresh';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';

/** Narrower than this and a card's name and amount no longer sit on one line. */
export const CARD_WIDTH = 350;
const HALF_GAP = space(1.25);

export interface CardListProps<T extends { id: string }> {
  items: T[];
  renderCard: (item: T) => ReactElement | null;
  empty: ReactElement;
  footer?: ReactElement;
  /** Pulling down loads the list again. */
  refetch?: () => Promise<unknown>;
}

/** Cards under each other on a phone, side by side on a tablet. */
export function CardList<T extends { id: string }>(props: CardListProps<T>) {
  const { items, renderCard, empty, footer, refetch } = props;
  const colors = useColors();
  const columns = useColumnCount(CARD_WIDTH);
  const pull = usePullRefresh(async () => refetch?.());
  return (
    <FlatList
      key={columns}
      data={items}
      numColumns={columns}
      keyExtractor={(item) => item.id}
      keyboardShouldPersistTaps="handled"
      renderItem={({ item }) => (
        <View style={{ width: `${100 / columns}%`, padding: HALF_GAP }}>{renderCard(item)}</View>
      )}
      ListEmptyComponent={empty}
      ListFooterComponent={footer}
      ListFooterComponentStyle={{ padding: HALF_GAP }}
      contentContainerStyle={{ paddingHorizontal: space(4) - HALF_GAP, paddingBottom: space(3) }}
      refreshControl={
        refetch ? (
          <RefreshControl
            refreshing={pull.isRefreshing}
            onRefresh={pull.onRefresh}
            colors={[colors.brand]}
          />
        ) : undefined
      }
    />
  );
}
