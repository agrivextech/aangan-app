import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Sheet } from '@/components/ui/sheet';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useForgotPassword } from '../api/use-sign-in';
import { forgotSchema, type ForgotValues } from '../schemas/sign-in.schema';

export function ForgotSheet({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const t = useTranslations('app');
  const forgot = useForgotPassword();
  const feedback = useMutationFeedback();
  const { control, handleSubmit } = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  });
  const submit = handleSubmit(async (values) => {
    const isSent = await feedback.run(forgot.mutateAsync(values), t('forgot.sent', values));
    if (isSent) onClose();
  });
  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title={t('forgot.title')}
      description={t('forgot.hint')}
      footer={
        <Button isWide label={t('forgot.submit')} isLoading={forgot.isPending} onPress={submit} />
      }
    >
      <FormField
        control={control}
        name="email"
        label={t('signIn.email')}
        input={{ inputMode: 'email', autoCapitalize: 'none', autoComplete: 'email' }}
      />
    </Sheet>
  );
}
