import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, type Control } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { ListRow } from '@/components/ui/list-row';
import { PasswordInput } from '@/components/ui/password-input';
import { Sheet } from '@/components/ui/sheet';
import { Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useErrorMessage } from '@/i18n/use-error-message';
import { useSignIn } from '../api/use-sign-in';
import { CodeStep } from './code-step';
import { businessesIn, type BusinessChoice } from '../lib/businesses';
import { needsCode } from '../lib/needs-code';
import { signInSchema, type SignInValues } from '../schemas/sign-in.schema';

type SignInBody = SignInValues & { businessId?: string };

/** Email and password, then a code when the person has turned that on. */
export function SignInForm() {
  const signIn = useSignIn();
  const [waiting, setWaiting] = useState<SignInBody | null>(null);
  const enter = (body: SignInBody) =>
    signIn.mutate(body, { onError: (error) => needsCode(error) && setWaiting(body) });
  const leaveCode = () => {
    setWaiting(null);
    signIn.reset();
  };
  if (!waiting) return <PasswordStep signIn={signIn} onEnter={enter} />;
  return (
    <CodeStep
      error={signIn.error}
      isPending={signIn.isPending}
      onCode={(code) => signIn.mutate({ ...waiting, code })}
      onBack={leaveCode}
    />
  );
}

interface PasswordStepProps {
  signIn: ReturnType<typeof useSignIn>;
  onEnter: (body: SignInBody) => void;
}

function PasswordStep({ signIn, onEnter }: PasswordStepProps) {
  const t = useTranslations('app.signIn');
  const errorMessage = useErrorMessage();
  const { control, handleSubmit, getValues } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });
  const businesses = businessesIn(signIn.error);
  const submit = handleSubmit(onEnter);
  return (
    <Stack gap={4}>
      <SignInFields control={control} onSubmit={() => void submit()} />
      {signIn.error && !businesses.length ? (
        <Txt tone="danger" accessibilityLiveRegion="polite">
          {errorMessage(signIn.error)}
        </Txt>
      ) : null}
      <Button size="lg" label={t('submit')} isLoading={signIn.isPending} onPress={submit} />
      <BusinessSheet
        businesses={businesses}
        onClose={signIn.reset}
        onPick={(businessId) => onEnter({ ...getValues(), businessId })}
      />
    </Stack>
  );
}

interface SignInFieldsProps {
  control: Control<SignInValues>;
  onSubmit: () => void;
}

function SignInFields({ control, onSubmit }: SignInFieldsProps) {
  const t = useTranslations('app.signIn');
  return (
    <>
      <FormField
        control={control}
        name="email"
        label={t('email')}
        input={{
          inputMode: 'email',
          autoCapitalize: 'none',
          autoComplete: 'email',
          autoCorrect: false,
        }}
      />
      <FormField
        control={control}
        name="password"
        label={t('password')}
        as={PasswordInput}
        input={{ autoComplete: 'current-password', onSubmitEditing: onSubmit }}
      />
    </>
  );
}

interface BusinessSheetProps {
  businesses: BusinessChoice[];
  onClose: () => void;
  onPick: (businessId: string) => void;
}

function BusinessSheet({ businesses, onClose, onPick }: BusinessSheetProps) {
  const t = useTranslations('app.signIn');
  return (
    <Sheet
      isOpen={businesses.length > 0}
      onClose={onClose}
      title={t('business')}
      description={t('businessHint')}
    >
      <Stack>
        {businesses.map(({ id, name }) => (
          <ListRow key={id} title={name} onPress={() => onPick(id)} />
        ))}
      </Stack>
    </Sheet>
  );
}
