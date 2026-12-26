import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { PasswordInput } from '@/components/ui/password-input';
import { Sheet } from '@/components/ui/sheet';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useChangePassword } from '../api/use-account';
import { usePasswordHint } from '../hooks/use-password-hint';
import { newPasswordSchema, type NewPasswordValues } from '../schemas/sign-in.schema';

const EMPTY: NewPasswordValues = { currentPassword: '', newPassword: '' };

export function PasswordSheet({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const t = useTranslations('app.account');
  const rule = usePasswordHint();
  const change = useChangePassword();
  const feedback = useMutationFeedback();
  const { control, handleSubmit, reset } = useForm<NewPasswordValues>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: EMPTY,
  });
  const close = () => {
    reset(EMPTY);
    onClose();
  };
  const submit = handleSubmit(async (values) => {
    if (await feedback.run(change.mutateAsync(values), t('changed'))) close();
  });
  return (
    <Sheet
      isOpen={isOpen}
      onClose={close}
      title={t('password')}
      footer={<Button isWide label={t('password')} isLoading={change.isPending} onPress={submit} />}
    >
      <FormField control={control} name="currentPassword" label={t('current')} as={PasswordInput} />
      <FormField
        control={control}
        name="newPassword"
        label={t('new')}
        hint={`${rule} ${t('newHint')}`}
        as={PasswordInput}
      />
    </Sheet>
  );
}
