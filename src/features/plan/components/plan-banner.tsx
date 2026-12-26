import { CreditCard } from 'lucide-react-native';
import { useFormatter, useTranslations } from 'use-intl';
import { Banner } from '@/components/layout/banners';
import { usePlan } from '../api/use-plan';

/** Tells whoever is working that the Aangan plan has lapsed, before an order fails to save. */
export function PlanBanner() {
  const t = useTranslations('plan');
  const format = useFormatter();
  const { data: plan } = usePlan();
  if (!plan) return null;
  if (plan.suspension) {
    const text = t('suspended', { reason: plan.suspension.reason });
    return <Banner icon={CreditCard} tone="danger" text={text} />;
  }
  if (!plan.writable) return <Banner icon={CreditCard} tone="danger" text={t('readOnly')} />;
  if (plan.status !== 'PAST_DUE') return null;
  const date = format.dateTime(new Date(plan.endsAt), { dateStyle: 'medium' });
  return <Banner icon={CreditCard} text={t('pastDue', { date })} />;
}
