import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useTranslations } from 'use-intl';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useLocalName } from '@/i18n/use-local-name';
import { formatMoney } from '@/lib/format/money';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { type BillableLine, type SplitLine, splitFrom } from '../../lib/split';
import { AdjustSheet } from './adjust-sheet';

export interface SplitSheetProps {
  billable: BillableLine[];
  current?: SplitLine[];
  onClose: () => void;
  onChange: (split: SplitLine[] | undefined) => void;
}

const pickedFrom = (current?: SplitLine[]) =>
  new Map((current ?? []).map((split) => [split.orderItemId, split.quantity]));

/** Guests paying for their own food: pick what goes on this bill, the rest waits. */
export function SplitSheet({ billable, current, onClose, onChange }: SplitSheetProps) {
  const t = useTranslations('billing.split');
  const [picked, setPicked] = useState(() => pickedFrom(current));
  const split = splitFrom(picked, billable);
  const pick = (id: string, quantity: number) => setPicked(new Map(picked).set(id, quantity));
  return (
    <AdjustSheet
      title={t('title')}
      description={t('hint')}
      isValid={!!split}
      onClose={onClose}
      onApply={() => onChange(split)}
      onRemove={current ? () => onChange(undefined) : undefined}
      removeLabel={t('remove')}
    >
      <Stack>
        {billable.map((item) => (
          <SplitRow
            key={item.line.id}
            item={item}
            quantity={picked.get(item.line.id) ?? 0}
            onChange={(quantity) => pick(item.line.id, quantity)}
          />
        ))}
      </Stack>
    </AdjustSheet>
  );
}

interface SplitRowProps {
  item: BillableLine;
  quantity: number;
  onChange: (quantity: number) => void;
}

function SplitRow({ item: { line, left }, quantity, onChange }: SplitRowProps) {
  const t = useTranslations('billing.split');
  const colors = useColors();
  const name = useLocalName()(line);
  return (
    <Row gap={3} style={[styles.row, { borderColor: colors.line }]}>
      <Stack isGrowing>
        <Txt weight="medium">{name}</Txt>
        <Txt size="sm" tone="inkMuted">
          {t('left', { count: left, price: formatMoney(line.unitPrice) })}
        </Txt>
      </Stack>
      <QuantityStepper name={name} value={quantity} min={0} max={left} onChange={onChange} />
    </Row>
  );
}

const styles = StyleSheet.create({
  row: { borderBottomWidth: 1, paddingVertical: space(2) },
});
