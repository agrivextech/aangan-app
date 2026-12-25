import { Plus } from 'lucide-react-native';
import { useTranslations } from 'use-intl';
import { Amount } from '@/components/ui/amount';
import { Button } from '@/components/ui/button';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { formatMoney } from '@/lib/format/money';
import type { PaymentEntry } from '../../hooks/use-payment-entry';
import { collectedBy, paidBy, splitByQr } from '../../lib/tenders';
import type { PaymentMethod } from '../../types';
import { AmountEntry } from './amount-entry';
import { DepositOffer } from './deposit-offer';
import { DivideEqually } from './divide-equally';
import { MethodGrid } from './method-grid';
import { RoomCharge } from './room-charge';
import { TenderList } from './tender-list';

export interface PaymentPanelProps {
  entry: PaymentEntry;
  methods: PaymentMethod[];
  /** Where the order sits, to spot the booking it came from. */
  tableIds: string[];
}

export function PaymentPanel({ entry, methods, tableIds }: PaymentPanelProps) {
  const t = useTranslations('billing.pay');
  const addLabel = t(entry.guests > 1 ? 'addShare' : 'addPart', {
    amount: formatMoney(entry.amount),
  });
  return (
    <Stack gap={4}>
      <DueHeader remaining={entry.remaining} paid={entry.paid} />
      <TenderList entry={entry} />
      <DepositOffer entry={entry} tableIds={tableIds} />
      <RoomCharge entry={entry} />
      <MethodGrid entry={entry} methods={methods} />
      <AmountEntry entry={entry} />
      <DivideEqually entry={entry} />
      {entry.canSplit ? (
        <Button variant="secondary" size="lg" icon={Plus} label={addLabel} onPress={entry.add} />
      ) : null}
    </Stack>
  );
}

function DueHeader({ remaining, paid }: { remaining: number; paid: number }) {
  const t = useTranslations('billing.pay');
  return (
    <Row justify="space-between" gap={3}>
      <Stack isGrowing>
        <Txt size="md" weight="semibold">
          {t(paid > 0 ? 'left' : 'due')}
        </Txt>
        {paid > 0 ? (
          <Txt size="sm" tone="inkMuted">
            {t('paidSoFar', { amount: formatMoney(paid) })}
          </Txt>
        ) : null}
      </Stack>
      <Amount paisa={remaining} size="display" weight="semibold" />
    </Row>
  );
}

export interface PayButtonProps {
  entry: PaymentEntry;
  due: number;
  qrMethodIds: string[];
  isPaying: boolean;
  onPay: (tenders: PaymentEntry['tenders']) => void;
}

/** Says what the tap does: the QR part is not paid until the guest scans. */
export function PayButton({ entry, due, qrMethodIds, isPaying, onPay }: PayButtonProps) {
  const t = useTranslations('billing.pay');
  const tenders = entry.all();
  const { direct, byQr } = splitByQr(tenders, qrMethodIds);
  // Nobody hands anything over now, so "Take" would be wrong.
  const isAllOnRoom = tenders.length > 0 && tenders.every((tender) => tender.folioId);
  const amount = formatMoney(collectedBy(byQr));
  const tips = collectedBy(tenders) - paidBy(tenders);
  const qrLabel = direct.length
    ? t('takeAndQr', { direct: formatMoney(collectedBy(direct)), amount })
    : t('showQr', { amount });
  return (
    <Button
      size="lg"
      label={
        byQr.length
          ? qrLabel
          : t(isAllOnRoom ? 'charge' : 'take', { amount: formatMoney(due + tips) })
      }
      isDisabled={!entry.canPay || due === 0}
      isLoading={isPaying}
      onPress={() => onPay(tenders)}
    />
  );
}
