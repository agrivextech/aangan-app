import type { ReactElement } from 'react';
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { useFormIssue } from '@/i18n/use-form-issue';
import { Field, type FieldProps } from './field';

export interface PickerProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  isInvalid: boolean;
}

export interface ControlledFieldProps<Values extends FieldValues, Parsed = Values> extends Omit<
  FieldProps,
  'children' | 'error'
> {
  control: Control<Values, unknown, Parsed>;
  name: FieldPath<Values>;
  /** A date, time or list control; text boxes use FormField. */
  children: (picker: PickerProps) => ReactElement;
}

/** Ties a control that opens a sheet to a form, with its error in words. */
export function ControlledField<Values extends FieldValues, Parsed = Values>(
  props: ControlledFieldProps<Values, Parsed>,
) {
  const { control, name, children, ...field } = props;
  const issue = useFormIssue();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange }, fieldState }) => (
        <Field {...field} error={issue(fieldState.error?.message)}>
          {children({
            label: field.label,
            value: String(value ?? ''),
            onChange,
            isInvalid: fieldState.invalid,
          })}
        </Field>
      )}
    />
  );
}
