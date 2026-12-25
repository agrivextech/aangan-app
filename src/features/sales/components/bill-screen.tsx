import { Printer, Undo2 } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { Screen } from '@/components/layout/screen';
import { Button } from '@/components/ui/button';
import { ScrollBody } from '@/components/ui/scroll-body';
import { Row } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useCan } from '@/features/auth';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { usePullRefresh } from '@/hooks/use-pull-refresh';
import { useReprint, useSalesBill } from '../api/use-sales-bills';
import { useOrderPlace } from '../hooks/use-order-place';
import { useStamp } from '../hooks/use-stamp';
import type { SaleBill } from '../types';
import { BillLines } from './bill-lines';
import { BuyerPanel, PaymentsPanel } from './bill-side';
import { CreditNoteSheet } from './credit-note-sheet';
import { CreditNotesPanel } from './credit-notes-panel';

/** One sales bill: what was on it, who paid what, and what was taken back. */
export function BillScreen({ id }: { id: string }) {
  const t = useTranslations('sales.bill');
  const query = useSalesBill(id);
  const pull = usePullRefresh(query.refetch);
  const title = query.data ? t('title', { number: query.data.number }) : '';
  return (
    <Screen title={title} backTo="/bills">
      <QueryView query={query}>
        {(bill) => (
          <ScrollBody {...pull}>
            <BillFacts bill={bill} />
            <BillActions bill={bill} />
            <BillLines bill={bill} />
            <BuyerPanel bill={bill} />
            <PaymentsPanel bill={bill} />
            <CreditNotesPanel bill={bill} />
          </ScrollBody>
        )}
      </QueryView>
    </Screen>
  );
}

function BillFacts({ bill }: { bill: SaleBill }) {
  const t = useTranslations('sales.bill');
  const place = useOrderPlace();
  const stamp = useStamp();
  return (
    <Txt tone="inkMuted">
      {t(bill.orderNumber ? 'line' : 'folioLine', {
        when: stamp(bill.issuedAt),
        place: place(bill),
        order: bill.orderNumber ?? 0,
        cashier: bill.cashierName ?? '',
        year: bill.fiscalYear,
      })}
    </Txt>
  );
}

function BillActions({ bill }: { bill: SaleBill }) {
  const t = useTranslations('sales.bill');
  const can = useCan();
  const reprint = useReprint();
  const { run } = useMutationFeedback();
  const [isCrediting, setIsCrediting] = useState(false);
  const canCredit = bill.status === 'ISSUED' && can('bill.cancel');
  const canPrint = bill.printCount === 0 || can('bill.reprint');
  if (!canCredit && !canPrint) return null;
  return (
    <Row gap={2}>
      {canPrint ? (
        <Button
          isWide
          variant="secondary"
          icon={Printer}
          label={t(bill.printCount ? 'reprint' : 'print')}
          isLoading={reprint.isPending}
          onPress={() => void run(reprint.mutateAsync(bill.id), t('printed'))}
        />
      ) : null}
      {canCredit ? (
        <Button
          isWide
          variant="secondary"
          icon={Undo2}
          label={t('credit')}
          onPress={() => setIsCrediting(true)}
        />
      ) : null}
      {isCrediting ? <CreditNoteSheet bill={bill} onClose={() => setIsCrediting(false)} /> : null}
    </Row>
  );
}
