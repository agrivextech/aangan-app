import { useState } from 'react';
import { QrPay } from '@/features/qr-payments';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useRefreshAfterBilling, useTakePayment } from '../api/use-billing-actions';
import type { PaymentResult, QrCollection } from '../types';

export interface QrCollectProps {
  collection: QrCollection;
  onDone: (result: PaymentResult) => void;
  onStop: () => void;
}

/** Guests sharing a bill scan in turn; each part is on the bill as soon as it is paid. */
export function QrCollect({ collection, onDone, onStop }: QrCollectProps) {
  const { bill, parts, payments } = collection;
  const [currentId, setCurrentId] = useState(parts[0]?.clientId);
  const refresh = useRefreshAfterBilling();
  const pay = useTakePayment();
  const { onError } = useMutationFeedback();
  const index = parts.findIndex((part) => part.clientId === currentId);
  const part = parts[index];
  if (!part) return null;
  // Named by part, so hearing about the same payment twice moves on once.
  const finish = () => {
    void refresh();
    const next = parts[index + 1];
    if (next) setCurrentId(next.clientId);
    else onDone({ bill, payments });
  };
  const recordByHand = () =>
    pay.mutate({ billId: bill.id, tenders: [part] }, { onSuccess: finish, onError });
  return (
    <QrPay
      key={part.clientId}
      billId={bill.id}
      billNumber={bill.number}
      amount={part.amount}
      tip={part.tip}
      clientId={part.clientId}
      onPaid={finish}
      onByHand={recordByHand}
      onStop={() => {
        void refresh();
        onStop();
      }}
    />
  );
}
