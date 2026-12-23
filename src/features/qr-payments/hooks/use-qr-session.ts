import { useState } from 'react';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { newClientId } from '@/lib/utils/client-id';
import { useCancelQr, useCheckQr, useQrPayment, useStartedQr } from '../api/use-qr-payments';
import { isOpenStage, stageOf } from '../lib/stage';
import { useSecondsLeft } from './use-seconds-left';

export interface QrSessionOptions {
  billId: string;
  amount: number;
  tip?: number;
  /** Made with the payment, so a reload in the middle cannot start two QRs. */
  clientId: string;
  onPaid: () => void;
}

/** One amount being collected; a new QR after one runs out is still the same session. */
export function useQrSession({ billId, amount, tip, clientId, onPaid }: QrSessionOptions) {
  const [attemptId, setAttemptId] = useState(clientId);
  const started = useStartedQr({ clientId: attemptId, billId, amount, tip });
  const live = useQrPayment(started.data);
  const cancel = useCancelQr();
  const check = useCheckQr();
  const feedback = useMutationFeedback();
  const qr = live.data ?? started.data;
  const asOf = live.data ? live.dataUpdatedAt : started.dataUpdatedAt;
  const secondsLeft = useSecondsLeft(qr?.secondsLeft ?? 0, asOf);
  const stage = stageOf({ qr, hasFailed: started.isError, secondsLeft });
  return {
    qr,
    stage,
    secondsLeft,
    error: started.error,
    isLeaving: cancel.isPending,
    isChecking: check.isPending,
    restart: () => setAttemptId(newClientId()),
    checkNow: () => qr && check.mutate(qr.id, { onError: feedback.onError }),
    /** Ends the QR first. If the guest had paid, that wins over where the cashier was going. */
    leave: async (next: () => void) => {
      if (!qr || !isOpenStage(stage)) return next();
      try {
        const ended = await cancel.mutateAsync(qr.id);
        if (ended.status === 'SUCCESS') onPaid();
        else next();
      } catch (error) {
        // Fonepay cannot be asked now. The API keeps checking and reports a payment.
        feedback.onError(error);
        next();
      }
    },
  };
}

export type QrSession = ReturnType<typeof useQrSession>;
