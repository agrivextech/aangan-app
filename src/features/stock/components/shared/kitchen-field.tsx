import { useTranslations } from 'use-intl';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/select';
import type { Shelf } from '../../types';

export interface KitchenFieldProps {
  shelf: Shelf;
  /** Empty is the branch's own store. */
  value: string;
  onChange: (branchId: string) => void;
}

/** Only where another branch makes stock for this one. */
export function KitchenField({ shelf, ...picker }: KitchenFieldProps) {
  const t = useTranslations('stock.requests');
  if (shelf.centralKitchens.length === 0) return null;
  const own = shelf.stores.length > 1 ? [{ value: '', label: t('ownStore') }] : [];
  const kitchens = shelf.centralKitchens.map(({ id, name }) => ({ value: id, label: name }));
  return (
    <Field label={t('askFrom')}>
      <Select {...picker} label={t('askFrom')} options={[...own, ...kitchens]} />
    </Field>
  );
}
