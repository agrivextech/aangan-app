import { Field, type FieldProps } from '@/components/ui/field';
import { MoneyInput } from '@/components/ui/money-input';

export interface MoneyFieldProps extends Omit<FieldProps, 'children'> {
  value: string;
  onChange: (value: string) => void;
}

export function MoneyField({ value, onChange, ...field }: MoneyFieldProps) {
  return (
    <Field {...field}>
      <MoneyInput accessibilityLabel={field.label} value={value} onChangeText={onChange} />
    </Field>
  );
}
