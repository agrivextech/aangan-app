import { HandCoins, Printer } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useTranslations } from 'use-intl';
import { Amount } from '@/components/ui/amount';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FactRow } from '@/components/ui/fact-row';
import { Panel, PanelHeader } from '@/components/ui/panel';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useCan } from '@/features/auth';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { formatMoney } from '@/lib/format/money';
import { useColors } from '@/theme/use-colors';
import { useCreditNotes, usePrintCreditNote } from '../api/use-sales-bills';
import { useStamp } from '../hooks/use-stamp';
import type { CreditNote, SaleBill } from '../types';
import { RefundSheet } from './refund-sheet';

/** Credit notes raised on the bill, the money given back on each, and what is still owed back. */
export function CreditNotesPanel({ bill }: { bill: SaleBill }) {
  const t = useTranslations('sales.credits');
  const { data } = useCreditNotes(bill.id);
  if (!data?.length) return null;
  return (
    <Panel>
      <PanelHeader title={t('title')} />
      {data.map((note) => (
        <NoteRow key={note.id} note={note} />
      ))}
    </Panel>
  );
}

function NoteRow({ note }: { note: CreditNote }) {
  const t = useTranslations('sales.credits');
  const colors = useColors();
  const stamp = useStamp();
  return (
    <Stack gap={3} pad={4} style={[styles.note, { borderColor: colors.line }]}>
      <FactRow label={note.number} details={[note.reason, stamp(note.issuedAt)]} isStrong>
        <Amount paisa={-note.total} />
      </FactRow>
      {note.isFullCancel ? <Badge label={t('cancelsBill')} /> : null}
      {note.refunds.map((refund) => (
        <FactRow
          key={refund.id}
          label={t('refundLine', { method: refund.methodName, when: stamp(refund.createdAt) })}
          details={[refund.reference]}
        >
          <Amount paisa={refund.amount} />
        </FactRow>
      ))}
      {note.refundable > 0 ? (
        <Txt weight="medium" tone="warning">
          {t('toRefund', { amount: formatMoney(note.refundable) })}
        </Txt>
      ) : null}
      <NoteActions note={note} />
    </Stack>
  );
}

function NoteActions({ note }: { note: CreditNote }) {
  const t = useTranslations('sales.credits');
  const can = useCan();
  const print = usePrintCreditNote();
  const { run } = useMutationFeedback();
  const [isRefunding, setIsRefunding] = useState(false);
  return (
    <Row gap={2} isWrapped>
      {note.refundable > 0 && can('payment.refund') ? (
        <Button isWide icon={HandCoins} label={t('refund')} onPress={() => setIsRefunding(true)} />
      ) : null}
      <Button
        isWide
        variant="secondary"
        icon={Printer}
        label={t('print')}
        isLoading={print.isPending}
        onPress={() => void run(print.mutateAsync(note.id), t('printed'))}
      />
      {isRefunding ? <RefundSheet note={note} onClose={() => setIsRefunding(false)} /> : null}
    </Row>
  );
}

const styles = StyleSheet.create({ note: { borderBottomWidth: 1 } });
