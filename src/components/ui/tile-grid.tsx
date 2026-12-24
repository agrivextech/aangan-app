import type { ReactElement } from 'react';
import { FlatList, View, type RefreshControlProps } from 'react-native';
import { useContentWidth } from '@/hooks/use-content-width';
import { space } from '@/theme/tokens';

const TILE_WIDTH = 168;

export interface TileGridProps<T extends { id: string }> {
  items: T[];
  renderTile: (item: T) => ReactElement | null;
  /** The part of the screen the grid has, when it is not the whole width. */
  width?: number;
  header?: ReactElement;
  empty?: ReactElement;
  refreshControl?: ReactElement<RefreshControlProps>;
}

/** As many equal columns as fit. Only tiles near the screen are drawn, so long menus stay quick. */
export function TileGrid<T extends { id: string }>(props: TileGridProps<T>) {
  const { items, renderTile, header, empty, refreshControl } = props;
  const screen = useContentWidth();
  const columns = Math.max(2, Math.floor((props.width ?? screen) / TILE_WIDTH));
  return (
    <FlatList
      key={columns}
      data={items}
      numColumns={columns}
      keyExtractor={(item) => item.id}
      keyboardShouldPersistTaps="handled"
      renderItem={({ item }) => (
        <View style={{ width: `${100 / columns}%`, padding: space(1.5) }}>{renderTile(item)}</View>
      )}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      refreshControl={refreshControl}
      contentContainerStyle={{ padding: space(2.5) }}
    />
  );
}
