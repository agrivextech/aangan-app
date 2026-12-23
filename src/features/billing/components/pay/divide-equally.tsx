import { useTranslations } from 'use-intl';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import type { PaymentEntry } from '../../hooks/use-payment-entry';
import { sharesPaid } from '../../lib/tenders';

const MAX_GUESTS = 30;

/** One bill, paid in equal parts; each guest can still pay their own way. */
export function DivideEqually({ entry }: { entry: PaymentEntry }) {
  const t = useTranslations('billing.pay.divide');
  const { guests, tenders, remaining } = entry;
  const paid = sharesPaid(tenders);
  const next = paid + 1;
  const hasTurn = guests > 1 && remaining > 0 && next <= guests;
  return (
    <Row gap={3}>
      <Stack isGrowing>
        <Txt weight="medium">{t('label')}</Txt>
        <Txt size="sm" tone="inkMuted">
          {hasTurn ? t('turn', { guest: next, guests }) : t('hint')}
        </Txt>
      </Stack>
      <QuantityStepper
        name={t('label')}
        value={guests}
        min={Math.max(1, paid)}
        max={MAX_GUESTS}
        onChange={entry.setGuests}
      />
    </Row>
  );
}
