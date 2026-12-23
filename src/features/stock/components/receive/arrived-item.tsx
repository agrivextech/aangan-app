import { useTranslations } from 'use-intl';
import { Panel } from '@/components/ui/panel';
import { DateField } from '@/components/ui/date-picker';
import { Field } from '@/components/ui/field';
import { MoneyInput } from '@/components/ui/money-input';
import { Stack } from '@/components/ui/stack';
import { formatQuantity } from '@/lib/format/quantity';
import type { ArrivedRow } from '../../lib/arrival';
import type { PurchaseOrder } from '../../types';
import { AmountInput } from '../shared/amount-input';
import { ItemRow } from '../shared/item-row';

interface ArrivedItemProps {
  line: PurchaseOrder['lines'][number];
  row: ArrivedRow;
  onChange: (patch: Partial<ArrivedRow>) => void;
}

/** One ordered item: how much came, and what the bill charges for it. */
export function ArrivedItem({ line, row, onChange }: ArrivedItemProps) {
  const t = useTranslations('stock.receive');
  const due = Math.max(0, line.quantity - line.receivedQuantity);
  const price = t('price', { unit: line.unit });
  return (
    <Panel>
      <Stack gap={3} pad={4}>
        <ItemRow name={line.name} detail={t('due', { quantity: formatQuantity(due, line.unit) })}>
          <AmountInput
            label={t('arrivedOf', { name: line.name })}
            unit={line.unit}
            value={row.quantity}
            onChange={(quantity) => onChange({ quantity })}
          />
        </ItemRow>
        <Field label={price}>
          <MoneyInput
            accessibilityLabel={`${line.name}, ${price}`}
            value={row.unitCost}
            onChangeText={(unitCost) => onChange({ unitCost })}
          />
        </Field>
        {line.hasBatches ? (
          <Field label={t('expiresOn')} isOptional>
            <DateField
              label={t('expiresOn')}
              value={row.expiresOn}
              onChange={(expiresOn) => onChange({ expiresOn })}
            />
          </Field>
        ) : null}
      </Stack>
    </Panel>
  );
}
