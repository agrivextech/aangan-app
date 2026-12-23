import { Field, type FieldProps } from './field';
import { Input, type InputProps } from './input';

export interface TextFieldProps extends Omit<FieldProps, 'children'> {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  input?: InputProps;
}

/** A labelled text box for the few places without a form. */
export function TextField(props: TextFieldProps) {
  const { value, onChange, placeholder, maxLength = 200, input, ...field } = props;
  return (
    <Field {...field}>
      <Input
        accessibilityLabel={field.label}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        maxLength={maxLength}
        isInvalid={!!field.error}
        {...input}
      />
    </Field>
  );
}
