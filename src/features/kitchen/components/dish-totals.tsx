import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Section } from '@/components/ui/section';
import { Row } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useLocalName } from '@/i18n/use-local-name';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { dishTotals } from '../lib/dish-totals';
import type { Kot } from '../types';

/** The batch to cook, so the same dish on five tickets goes in one pan. */
export function DishTotals({ tickets }: { tickets: Kot[] }) {
  const t = useTranslations('kitchen');
  const localName = useLocalName();
  const colors = useColors();
  const totals = dishTotals(tickets);
  // One ticket already shows its own dishes.
  if (tickets.length < 2 || !totals.length) return null;
  return (
    <Section title={t('totals')}>
      <Row gap={2} isWrapped>
        {totals.map((dish) => (
          <View
            key={dish.name}
            style={[styles.dish, { backgroundColor: colors.surface, borderColor: colors.line }]}
          >
            <Txt weight="semibold" isNumeric>
              {dish.quantity}
            </Txt>
            <Txt>{localName(dish)}</Txt>
          </View>
        ))}
      </Row>
    </Section>
  );
}

const styles = StyleSheet.create({
  dish: {
    flexDirection: 'row',
    gap: space(2),
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: space(2.5),
    paddingVertical: space(1.5),
  },
});
