import { useTranslations } from 'use-intl';
import { TextField } from '@/components/ui/text-field';

export interface ReasonFieldProps {
  /** Which texts to use: for one dish, or for the whole order. */
  scope: 'order.cancel' | 'order.actions.cancel';
  isNeeded: boolean;
  value: string;
  onChange: (reason: string) => void;
}

/** Why something is cancelled; optional until the kitchen has seen it. */
export function ReasonField({ scope, isNeeded, value, onChange }: ReasonFieldProps) {
  const t = useTranslations(scope);
  return (
    <TextField
      label={isNeeded ? t('reason') : t('reasonOptional')}
      placeholder={t('reasonPlaceholder')}
      value={value}
      onChange={onChange}
    />
  );
}
