import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/select';
import type { ShelfStore } from '../../types';

export interface StoreFieldProps {
  label: string;
  stores: ShelfStore[];
  value: string;
  onChange: (storeId: string) => void;
}

/** Hidden in a branch with one store: there is nothing to choose. */
export function StoreField({ label, stores, ...picker }: StoreFieldProps) {
  if (stores.length < 2) return null;
  return (
    <Field label={label}>
      <Select
        {...picker}
        label={label}
        options={stores.map(({ id, name }) => ({ value: id, label: name }))}
      />
    </Field>
  );
}
