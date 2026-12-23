import { X } from 'lucide-react-native';
import { useTranslations } from 'use-intl';
import { IconButton } from '@/components/ui/icon-button';
import { Row, Stack } from '@/components/ui/stack';
import type { AmountLines } from '../../hooks/use-amount-lines';
import type { ShelfItem } from '../../types';
import { AmountInput } from './amount-input';
import { ItemPicker } from './item-picker';
import { ItemRow } from './item-row';

export interface ItemLinesProps {
  form: AmountLines;
  items: ShelfItem[];
}

export function ItemLines({ form, items }: ItemLinesProps) {
  const t = useTranslations('stock.items');
  const picked = new Set(form.lines.map(({ item }) => item.id));
  return (
    <Stack gap={3}>
      {form.lines.length ? (
        <Stack>
          {form.lines.map(({ item, amount }) => (
            <ItemRow key={item.id} name={item.name}>
              <Row gap={1}>
                <AmountInput
                  label={t('amountOf', { name: item.name })}
                  unit={item.unit}
                  value={amount}
                  onChange={(value) => form.setAmount(item.id, value)}
                />
                <IconButton
                  icon={X}
                  label={t('remove', { name: item.name })}
                  onPress={() => form.remove(item.id)}
                />
              </Row>
            </ItemRow>
          ))}
        </Stack>
      ) : null}
      <ItemPicker items={items.filter((item) => !picked.has(item.id))} onPick={form.add} />
    </Stack>
  );
}
