import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { TextField } from '@/components/ui/text-field';
import { AdjustSheet } from './adjust-sheet';

export interface PointsSheetProps {
  available: number;
  current?: number;
  onClose: () => void;
  onChange: (points: number | undefined) => void;
}

/** Points come off as the programme's rate says; the preview shows what they are worth. */
export function PointsSheet({ available, current, onClose, onChange }: PointsSheetProps) {
  const t = useTranslations('billing.points');
  const [text, setText] = useState(String(current ?? available));
  const points = /^\d+$/.test(text.trim()) ? Number(text) : 0;
  const isTooMany = points > available;
  return (
    <AdjustSheet
      title={t('title')}
      description={t('available', { points: available })}
      isValid={points > 0 && !isTooMany}
      onClose={onClose}
      onApply={() => onChange(points)}
      onRemove={current ? () => onChange(undefined) : undefined}
      removeLabel={t('remove')}
    >
      <TextField
        label={t('label')}
        error={isTooMany ? t('tooMany', { points: available }) : undefined}
        value={text}
        onChange={setText}
        input={{ inputMode: 'numeric', isNumeric: true }}
      />
    </AdjustSheet>
  );
}
