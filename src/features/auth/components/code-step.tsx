import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useErrorMessage } from '@/i18n/use-error-message';
import { needsCode } from '../lib/needs-code';

export interface CodeStepProps {
  error: unknown;
  isPending: boolean;
  onCode: (code: string) => void;
  onBack: () => void;
}

/** The second step of signing in, in place of the email and password. */
export function CodeStep({ error, isPending, onCode, onBack }: CodeStepProps) {
  const t = useTranslations('app.signIn');
  const errorMessage = useErrorMessage();
  const [isBackup, setIsBackup] = useState(false);
  const [code, setCode] = useState('');
  const submit = () => onCode(code.trim());
  const swap = () => {
    setIsBackup(!isBackup);
    setCode('');
  };
  return (
    <Stack gap={4}>
      <CodeField key={String(isBackup)} {...{ isBackup, code, setCode, submit }} />
      {error && !needsCode(error) ? (
        <Txt tone="danger" accessibilityLiveRegion="polite">
          {errorMessage(error)}
        </Txt>
      ) : null}
      <Button
        size="lg"
        label={t('submit')}
        isLoading={isPending}
        isDisabled={!code.trim()}
        onPress={submit}
      />
      <Button variant="ghost" label={t(isBackup ? 'useApp' : 'useBackup')} onPress={swap} />
      <Button variant="ghost" label={t('back')} onPress={onBack} />
    </Stack>
  );
}

interface CodeFieldProps {
  isBackup: boolean;
  code: string;
  setCode: (code: string) => void;
  submit: () => void;
}

function CodeField({ isBackup, code, setCode, submit }: CodeFieldProps) {
  const t = useTranslations('app.signIn');
  const label = t(isBackup ? 'backup' : 'code');
  return (
    <Field label={label} hint={t(isBackup ? 'backupHint' : 'codeHint')}>
      <Input
        autoFocus
        accessibilityLabel={label}
        inputMode={isBackup ? 'text' : 'numeric'}
        autoCapitalize={isBackup ? 'characters' : 'none'}
        autoComplete={isBackup ? 'off' : 'one-time-code'}
        autoCorrect={false}
        value={code}
        onChangeText={setCode}
        onSubmitEditing={submit}
      />
    </Field>
  );
}
