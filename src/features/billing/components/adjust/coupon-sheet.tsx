import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { TextField } from '@/components/ui/text-field';
import { AdjustSheet } from './adjust-sheet';

export interface CouponSheetProps {
  current?: string;
  onClose: () => void;
  onChange: (code: string | undefined) => void;
}

/** The preview checks the code; a bad one shows its reason on the bill. */
export function CouponSheet({ current, onClose, onChange }: CouponSheetProps) {
  const t = useTranslations('billing.coupon');
  const [code, setCode] = useState(current ?? '');
  const trimmed = code.trim().toUpperCase();
  return (
    <AdjustSheet
      title={t('title')}
      isValid={!!trimmed}
      onClose={onClose}
      onApply={() => onChange(trimmed)}
      onRemove={current ? () => onChange(undefined) : undefined}
      removeLabel={t('remove')}
    >
      <TextField
        label={t('code')}
        maxLength={40}
        value={code}
        onChange={setCode}
        input={{ autoCapitalize: 'characters', autoCorrect: false, autoFocus: true }}
      />
    </AdjustSheet>
  );
}
