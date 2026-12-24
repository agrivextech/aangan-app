import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import type { PosItem } from '@/features/menu';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useLocalName } from '@/i18n/use-local-name';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { useSetLeft, useSetSoldOut } from '../api/use-dish-supply';
import { parseLeft } from '../lib/dish-supply';

export function DishSupplyRow({ dish }: { dish: PosItem }) {
  const t = useTranslations('kitchen.supply');
  const colors = useColors();
  const name = useLocalName()(dish);
  const { mutate, isPending } = useSetSoldOut();
  const { onError } = useMutationFeedback();
  return (
    <Row gap={2} style={[styles.row, { borderColor: colors.line }]}>
      <Stack isGrowing>
        <Txt weight="medium">{name}</Txt>
        {dish.isSoldOut ? (
          <Txt size="sm" tone="danger">
            {t(dish.isOutOfStock ? 'outOfStock' : 'soldOut')}
          </Txt>
        ) : null}
      </Stack>
      {/* A fresh count from another till starts the field over. */}
      <LeftInput key={dish.left} dish={dish} name={name} />
      <Button
        variant={dish.isSoldOut ? 'primary' : 'secondary'}
        label={dish.isSoldOut ? t('sellAgain') : t('markSoldOut')}
        accessibilityLabel={
          dish.isSoldOut ? t('sellAgainFor', { name }) : t('markSoldOutFor', { name })
        }
        isDisabled={isPending}
        onPress={() => mutate({ itemId: dish.id, soldOut: !dish.isSoldOut }, { onError })}
        style={styles.action}
      />
    </Row>
  );
}

const toText = (left: number | null) => (left === null ? '' : String(left));

/** Saves on Enter or leaving the field; anything but a whole number goes back. */
function LeftInput({ dish, name }: { dish: PosItem; name: string }) {
  const t = useTranslations('kitchen.supply');
  const [text, setText] = useState(toText(dish.left));
  const { mutate } = useSetLeft();
  const { onError } = useMutationFeedback();
  const commit = () => {
    const left = parseLeft(text);
    if (left === undefined) setText(toText(dish.left));
    else if (left !== dish.left) mutate({ itemId: dish.id, left }, { onError });
  };
  return (
    <View style={styles.left}>
      <Input
        accessibilityLabel={t('leftFor', { name })}
        inputMode="numeric"
        placeholder={t('noLimit')}
        value={text}
        onChangeText={setText}
        onBlur={commit}
        returnKeyType="done"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { borderBottomWidth: 1, paddingVertical: space(2.5), marginRight: space(2) },
  left: { width: 92 },
  action: { width: 118, paddingHorizontal: space(1) },
});
