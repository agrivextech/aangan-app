import { zodResolver } from '@hookform/resolvers/zod';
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
import { businessesIn, type BusinessChoice } from '../lib/businesses';
import { signInSchema, type SignInValues } from '../schemas/sign-in.schema';

export function SignInForm() {
  const t = useTranslations('app.signIn');
  const errorMessage = useErrorMessage();
  const signIn = useSignIn();
  const { control, handleSubmit, getValues } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });
  const businesses = businessesIn(signIn.error);
  const submit = handleSubmit((values) => signIn.mutate(values));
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
        onPick={(businessId) => signIn.mutate({ ...getValues(), businessId })}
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
