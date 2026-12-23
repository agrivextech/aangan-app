import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Sheet } from '@/components/ui/sheet';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useSaveProfile } from '../api/use-account';
import type { useMe } from '../api/use-me';
import { profileSchema, type ProfileValues } from '../schemas/sign-in.schema';

interface ProfileSheetProps {
  me: NonNullable<ReturnType<typeof useMe>['data']>;
  isOpen: boolean;
  onClose: () => void;
}

export function ProfileSheet({ me, isOpen, onClose }: ProfileSheetProps) {
  const t = useTranslations('app.account');
  const tc = useTranslations('common');
  const save = useSaveProfile();
  const feedback = useMutationFeedback();
  const { control, handleSubmit } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: me.name, phone: me.phone ?? '' },
  });
  const submit = handleSubmit(async (values) => {
    if (await feedback.run(save.mutateAsync(values), t('saved'))) onClose();
  });
  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title={t('title')}
      description={me.email ?? undefined}
      footer={
        <Button isWide label={tc('saveChanges')} isLoading={save.isPending} onPress={submit} />
      }
    >
      <FormField control={control} name="name" label={t('name')} />
      <FormField
        control={control}
        name="phone"
        label={t('phone')}
        isOptional
        input={{ inputMode: 'tel' }}
      />
    </Sheet>
  );
}
