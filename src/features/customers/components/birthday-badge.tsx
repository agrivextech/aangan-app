import { useTranslations } from 'use-intl';
import { Badge } from '@/components/ui/badge';
import { birthdayIn } from '../lib/birthday';
import type { Customer } from '../types';

/** Shows only when the guest's birthday is today or within a week. */
export function BirthdayBadge({ customer }: { customer: Customer }) {
  const t = useTranslations('billing.customer');
  const days = birthdayIn(customer.birthday);
  return days === null ? null : <Badge tone="warning" label={t('birthday', { days })} />;
}
