import { useState, type ComponentType } from 'react';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input, type InputProps } from '@/components/ui/input';
import { Stack } from '@/components/ui/stack';
import { useErrorMessage } from '@/i18n/use-error-message';

interface OneFieldStepProps {
  label: string;
  hint?: string;
  submitLabel: string;
  error: unknown;
  isPending: boolean;
  onSubmit: (value: string) => void;
  as?: ComponentType<InputProps>;
  input?: InputProps;
}

/** One thing to type and one button, for each step of setting up the code. */
export function OneFieldStep({ as: Control = Input, ...step }: OneFieldStepProps) {
  const errorMessage = useErrorMessage();
  const [value, setValue] = useState('');
  const submit = () => step.onSubmit(value.trim());
  return (
    <Stack gap={4}>
      <Field
        label={step.label}
        hint={step.hint}
        error={step.error ? errorMessage(step.error) : undefined}
      >
        <Control
          {...step.input}
          accessibilityLabel={step.label}
          value={value}
          onChangeText={setValue}
          onSubmitEditing={submit}
        />
      </Field>
      <Button
        size="lg"
        label={step.submitLabel}
        isLoading={step.isPending}
        isDisabled={!value.trim()}
        onPress={submit}
      />
    </Stack>
  );
}
