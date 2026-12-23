import { CalendarCheck } from 'lucide-react-native';
import { useState } from 'react';
import { useFormatter, useTranslations } from 'use-intl';
import { Amount } from '@/components/ui/amount';
import { Button } from '@/components/ui/button';
import { ListRow } from '@/components/ui/list-row';
import { Panel } from '@/components/ui/panel';
import { Sheet } from '@/components/ui/sheet';
import { newClientId } from '@/lib/utils/client-id';
import { useHeldDeposits } from '../../api/use-billing-data';
import type { PaymentEntry } from '../../hooks/use-payment-entry';
import { depositTender } from '../../lib/tenders';
import type { HeldDeposit } from '../../types';

export interface DepositOfferProps {
  entry: PaymentEntry;
  tableIds: string[];
}

/**
 * Deposits guests paid when they booked. The one for this table is offered straight away;
 * the rest are a tap away, since guests are often moved to another table.
 */
export function DepositOffer({ entry, tableIds }: DepositOfferProps) {
  const t = useTranslations('billing.deposit');
  const [isPicking, setIsPicking] = useState(false);
  const { here, others } = useOpenDeposits(entry, tableIds);
  if (entry.remaining === 0 || !(here.length + others.length)) return null;
  const spend = (held: HeldDeposit) => {
    const name = t('part', { name: held.guestName });
    const { remaining } = entry;
    entry.addPart(depositTender(held, { clientId: newClientId(), name, remaining }));
    setIsPicking(false);
  };
  return (
    <>
      <DepositList deposits={here} onUse={spend} />
      {others.length ? (
        <Button
          variant="secondary"
          icon={CalendarCheck}
          label={t(here.length ? 'another' : 'pick')}
          onPress={() => setIsPicking(true)}
        />
      ) : null}
      <Sheet
        isOpen={isPicking}
        onClose={() => setIsPicking(false)}
        title={t('pickTitle')}
        description={t('pickDescription')}
      >
        <DepositList deposits={others} onUse={spend} />
      </Sheet>
    </>
  );
}

/** Held deposits not yet used on this bill, split by whether the booking is for this table. */
function useOpenDeposits(entry: PaymentEntry, tableIds: string[]) {
  const { data = [] } = useHeldDeposits();
  const used = new Set(entry.tenders.map((tender) => tender.reservationId));
  const open = data.filter((held) => !used.has(held.reservationId));
  const isHere = (held: HeldDeposit) => !!held.tableId && tableIds.includes(held.tableId);
  return { here: open.filter(isHere), others: open.filter((held) => !isHere(held)) };
}

interface DepositListProps {
  deposits: HeldDeposit[];
  onUse: (held: HeldDeposit) => void;
}

function DepositList({ deposits, onUse }: DepositListProps) {
  const t = useTranslations('billing.deposit');
  const format = useFormatter();
  if (!deposits.length) return null;
  const detailOf = ({ reservedFor, tableName }: HeldDeposit) => {
    const when = format.dateTime(new Date(reservedFor), {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    });
    return tableName ? t('bookedTable', { table: tableName, when }) : t('booked', { when });
  };
  return (
    <Panel>
      {deposits.map((held) => (
        <ListRow
          key={held.reservationId}
          title={held.guestName}
          detail={detailOf(held)}
          trailing={<Amount paisa={held.amount} weight="medium" />}
          onPress={() => onUse(held)}
        />
      ))}
    </Panel>
  );
}
