import type { ComponentType } from 'react';
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { useFormIssue } from '@/i18n/use-form-issue';
import { Field, type FieldProps } from './field';
import { Input, type InputProps } from './input';

export interface FormFieldProps<Values extends FieldValues, Parsed = Values> extends Omit<
  FieldProps,
  'children' | 'error'
> {
  control: Control<Values, unknown, Parsed>;
  name: FieldPath<Values>;
  /** The box to type in; a plain one unless money or a password is wanted. */
  as?: ComponentType<InputProps>;
  input?: InputProps;
}

/** A labelled text box tied to a form, with its error in words. */
export function FormField<Values extends FieldValues, Parsed = Values>(
  props: FormFieldProps<Values, Parsed>,
) {
  const { control, name, as: Box = Input, input, ...field } = props;
  const issue = useFormIssue();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur, ref }, fieldState }) => (
        <Field {...field} error={issue(fieldState.error?.message)}>
          <Box
            ref={ref}
            accessibilityLabel={field.label}
            value={String(value ?? '')}
            onChangeText={onChange}
            onBlur={onBlur}
            isInvalid={fieldState.invalid}
            {...input}
          />
        </Field>
      )}
    />
  );
}
