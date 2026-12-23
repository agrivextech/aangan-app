import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { TextField } from '@/components/ui/text-field';
import type { Buyer } from '../../types';
import { AdjustSheet } from './adjust-sheet';

export interface BuyerSheetProps {
  current?: Buyer;
  /** Filled in from the attached customer the first time. */
  suggested?: Buyer;
  onClose: () => void;
  onChange: (buyer: Buyer | undefined) => void;
}

const PAN_PATTERN = /^\d{9}$/;
const FIELDS = ['name', 'pan', 'address', 'phone'] as const;
const LIMITS = { name: 120, pan: 9, address: 200, phone: 20 } as const;
const KEYBOARDS = { name: 'text', pan: 'numeric', address: 'text', phone: 'tel' } as const;

/** A business buyer's PAN turns the bill into a full tax invoice. */
export function BuyerSheet({ current, suggested, onClose, onChange }: BuyerSheetProps) {
  const t = useTranslations('billing.buyer');
  const [buyer, setBuyer] = useState<Buyer>(current ?? suggested ?? {});
  const isPanValid = !buyer.pan || PAN_PATTERN.test(buyer.pan);
  const cleaned = Object.fromEntries(
    FIELDS.map((key) => [key, buyer[key]?.trim() || undefined]),
  ) as Buyer;
  return (
    <AdjustSheet
      title={t('title')}
      description={t('hint')}
      isValid={isPanValid && FIELDS.some((key) => cleaned[key])}
      onClose={onClose}
      onApply={() => onChange(cleaned)}
      onRemove={current ? () => onChange(undefined) : undefined}
      removeLabel={t('remove')}
    >
      {FIELDS.map((key) => (
        <TextField
          key={key}
          label={t(key)}
          error={key === 'pan' && !isPanValid ? t('panInvalid') : undefined}
          maxLength={LIMITS[key]}
          value={buyer[key] ?? ''}
          onChange={(text) => setBuyer({ ...buyer, [key]: text })}
          input={{ inputMode: KEYBOARDS[key] }}
        />
      ))}
    </AdjustSheet>
  );
}
