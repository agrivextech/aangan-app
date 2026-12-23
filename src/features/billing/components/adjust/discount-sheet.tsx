import { useTranslations } from 'use-intl';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { MoneyInput } from '@/components/ui/money-input';
import { QuickPicks } from '@/components/ui/quick-picks';
import { Segmented } from '@/components/ui/segmented';
import { TextField } from '@/components/ui/text-field';
import { formatMoney } from '@/lib/format/money';
import { type DiscountForm, useDiscountForm } from '../../hooks/use-discount-form';
import { type Discount, discountCeiling } from '../../lib/adjustments';
import type { DiscountType } from '../../types';
import { AdjustSheet } from './adjust-sheet';

export interface DiscountSheetProps {
  current?: Discount;
  subtotal: number;
  maxDiscountBp: number;
  onClose: () => void;
  onChange: (discount: Discount | undefined) => void;
}

const REASONS = ['regular', 'staff', 'complaint', 'manager'] as const;

export function DiscountSheet(props: DiscountSheetProps) {
  const { current, subtotal, maxDiscountBp, onClose, onChange } = props;
  const t = useTranslations('billing.discount');
  const form = useDiscountForm(current, subtotal, maxDiscountBp);
  const amount = formatMoney(discountCeiling(subtotal, maxDiscountBp));
  return (
    <AdjustSheet
      title={t('title')}
      description={t('limit', { percent: maxDiscountBp / 100, amount })}
      isValid={!!form.discount}
      onClose={onClose}
      onApply={() => form.discount && onChange(form.discount)}
      onRemove={current ? () => onChange(undefined) : undefined}
      removeLabel={t('remove')}
    >
      <Segmented<DiscountType>
        label={t('kind')}
        value={form.type}
        options={[
          { value: 'PERCENT', label: t('percent') },
          { value: 'AMOUNT', label: t('amount') },
        ]}
        onChange={form.setType}
      />
      <DiscountValue form={form} />
      <TextField label={t('reason')} value={form.reason} onChange={form.setReason} />
      <QuickPicks
        picks={REASONS.map((key) => {
          const label = t(`reasons.${key}`);
          return { value: label, label };
        })}
        onPick={form.setReason}
      />
    </AdjustSheet>
  );
}

function DiscountValue({ form }: { form: DiscountForm }) {
  const t = useTranslations('billing.discount');
  const isPercent = form.type === 'PERCENT';
  const label = t(isPercent ? 'percentLabel' : 'amountLabel');
  const box = {
    accessibilityLabel: label,
    autoFocus: true,
    isInvalid: !!form.issue,
    value: form.text,
    onChangeText: form.setText,
  };
  return (
    <Field
      label={label}
      error={form.issue ? t(`issues.${form.issue}`) : undefined}
      hint={form.amount > 0 ? t('preview', { amount: formatMoney(form.amount) }) : undefined}
    >
      {isPercent ? <Input inputMode="decimal" isNumeric {...box} /> : <MoneyInput {...box} />}
    </Field>
  );
}
