import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Amount } from '@/components/ui/amount';
import { Row } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import type { PosItem } from '@/features/menu';
import { useLocalName } from '@/i18n/use-local-name';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';

export interface ItemTileProps {
  item: PosItem;
  count: number;
  onPick: (item: PosItem) => void;
  onOptions: (item: PosItem) => void;
}

export const ItemTile = memo(function ItemTile({ item, count, onPick, onOptions }: ItemTileProps) {
  const localName = useLocalName();
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={localName(item)}
      accessibilityState={{ disabled: item.isSoldOut }}
      disabled={item.isSoldOut}
      onPress={() => onPick(item)}
      onLongPress={() => onOptions(item)}
      style={({ pressed }) => [
        styles.tile,
        {
          backgroundColor: item.isSoldOut || pressed ? colors.sunken : colors.surface,
          borderColor: count ? colors.brand : colors.line,
        },
      ]}
    >
      <Row align="flex-start" gap={2}>
        <Txt
          weight="medium"
          numberOfLines={2}
          tone={item.isSoldOut ? 'inkMuted' : 'ink'}
          style={styles.name}
        >
          {localName(item)}
        </Txt>
        {count ? <CountBadge count={count} /> : null}
      </Row>
      <ItemMeta item={item} />
    </Pressable>
  );
});

function CountBadge({ count }: { count: number }) {
  const t = useTranslations('order.menu');
  const colors = useColors();
  return (
    <View
      accessibilityLabel={t('onOrder', { count })}
      style={[styles.count, { backgroundColor: colors.brand }]}
    >
      <Txt size="sm" weight="semibold" tone="onBrand" isNumeric>
        {count}
      </Txt>
    </View>
  );
}

function ItemMeta({ item }: { item: PosItem }) {
  const t = useTranslations('order.menu');
  if (item.isSoldOut) {
    return (
      <Txt size="sm" weight="medium" tone="danger">
        {t('soldOut')}
      </Txt>
    );
  }
  const hasOptions = item.variants.length > 0 || item.addonGroupIds.length > 0;
  return (
    <Row justify="space-between" gap={2}>
      <Row gap={1}>
        <Amount paisa={item.price} size="sm" tone="inkMuted" />
        {item.isByWeight ? (
          <Txt size="sm" tone="inkMuted">
            {t('perKilo')}
          </Txt>
        ) : null}
      </Row>
      {item.left !== null ? (
        <Txt size="sm" weight="medium" tone="warning">
          {t('left', { count: item.left })}
        </Txt>
      ) : hasOptions ? (
        <Txt size="sm" tone="inkFaint">
          {t('options')}
        </Txt>
      ) : null}
    </Row>
  );
}

const styles = StyleSheet.create({
  tile: {
    height: 98,
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: radius.md,
    padding: space(3),
  },
  name: { flex: 1 },
  count: {
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    paddingHorizontal: space(1),
  },
});
