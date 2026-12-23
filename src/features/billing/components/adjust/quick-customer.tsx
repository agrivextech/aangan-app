import { UserPlus } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Section } from '@/components/ui/section';
import { Stack } from '@/components/ui/stack';
import { TextField } from '@/components/ui/text-field';
import { useQuickCustomer } from '@/features/customers';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import type { Customer } from '../../types';

/** The rule the API stores guest phones by: 7 to 15 digits, + in front if needed. */
const PHONE_PATTERN = /^\+?\d{7,15}$/;
const looksLikePhone = (text: string) => /^\+?\d+$/.test(text.trim());

export interface QuickCustomerProps {
  search: string;
  onAdded: (customer: Customer) => void;
}

/** What was searched seeds the form: digits become the phone, anything else the name. */
export function QuickCustomer({ search, onAdded }: QuickCustomerProps) {
  const t = useTranslations('billing.customer');
  const create = useQuickCustomer();
  const { run } = useMutationFeedback();
  const [name, setName] = useState(looksLikePhone(search) ? '' : search.trim());
  const [phone, setPhone] = useState(looksLikePhone(search) ? search.trim() : '');
  const isPhoneValid = !phone || PHONE_PATTERN.test(phone);
  const submit = async () => {
    const task = create.mutateAsync({ name: name.trim(), phone: phone || undefined });
    if (await run(task, t('added', { name: name.trim() }))) onAdded(await task);
  };
  return (
    <Section title={t('addTitle')}>
      <Stack gap={3}>
        <TextField label={t('name')} maxLength={120} value={name} onChange={setName} />
        <TextField
          label={t('phone')}
          error={isPhoneValid ? undefined : t('phoneInvalid')}
          maxLength={16}
          value={phone}
          onChange={setPhone}
          input={{ inputMode: 'tel' }}
        />
        <Button
          variant="secondary"
          size="lg"
          icon={UserPlus}
          label={t('add')}
          isDisabled={!name.trim() || !isPhoneValid}
          isLoading={create.isPending}
          onPress={() => void submit()}
        />
      </Stack>
    </Section>
  );
}
