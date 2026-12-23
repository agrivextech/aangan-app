import { Printer } from 'lucide-react-native';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Note } from '@/components/ui/note';
import { Skeleton } from '@/components/ui/skeleton';
import { useCan } from '@/features/auth';
import { BirthdayBadge } from '@/features/customers';
import { useErrorMessage } from '@/i18n/use-error-message';
import type { Checkout } from '../../hooks/use-checkout';
import { AdjustPanel } from '../adjust/adjust-panel';
import { BillPanel } from './bill-panel';

/** The bill as it stands; until it is issued the cashier can still change it. */
export function BillSide({ checkout }: { checkout: Checkout }) {
  const t = useTranslations('billing.summary');
  const errorMessage = useErrorMessage();
  const { summary, bill, previewError } = checkout;
  const { customer } = checkout.adjustments;
  return (
    <>
      {bill ? null : <AdjustPanel checkout={checkout} />}
      {customer ? <BirthdayBadge customer={customer} /> : null}
      {previewError ? <Note tone="danger" text={errorMessage(previewError)} /> : null}
      {summary ? <BillPanel summary={summary} /> : null}
      {summary || previewError ? null : <Skeleton height={280} />}
      {bill ? <Note text={t('issuedHint')} /> : <PrintFirst checkout={checkout} />}
    </>
  );
}

/** Guests who ask for the bill before they decide how to pay. */
function PrintFirst({ checkout }: { checkout: Checkout }) {
  const t = useTranslations('billing');
  const can = useCan();
  if (!can('bill.create')) return null;
  return (
    <Button
      variant="secondary"
      icon={Printer}
      label={t('printFirst')}
      isDisabled={checkout.isBusy || !checkout.summary}
      onPress={checkout.issueAndPrint}
    />
  );
}
