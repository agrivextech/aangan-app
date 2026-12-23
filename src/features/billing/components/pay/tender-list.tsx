import { X } from 'lucide-react-native';
import { useTranslations } from 'use-intl';
import { Amount } from '@/components/ui/amount';
import { IconButton } from '@/components/ui/icon-button';
import { ListRow } from '@/components/ui/list-row';
import { Panel } from '@/components/ui/panel';
import { formatMoney } from '@/lib/format/money';
import type { PaymentEntry } from '../../hooks/use-payment-entry';
import type { TenderDraft } from '../../lib/tenders';

/** Parts already added to a split payment. */
export function TenderList({ entry }: { entry: PaymentEntry }) {
  const t = useTranslations('billing.pay');
  if (!entry.tenders.length) return null;
  const detailOf = ({ tip, reference }: TenderDraft) =>
    [tip ? t('withTip', { amount: formatMoney(tip) }) : null, reference]
      .filter(Boolean)
      .join(', ') || undefined;
  return (
    <Panel>
      {entry.tenders.map((tender) => (
        <ListRow
          key={tender.clientId}
          title={tender.method.name}
          detail={detailOf(tender)}
          trailing={
            <>
              <Amount paisa={tender.amount} weight="medium" />
              <IconButton
                icon={X}
                label={t('removePart', { method: tender.method.name })}
                onPress={() => entry.remove(tender.clientId)}
              />
            </>
          }
        />
      ))}
    </Panel>
  );
}
