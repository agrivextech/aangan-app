import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { HOME_PATHS, liveLines } from '@/features/orders';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useCancelOrder } from '../../api/use-order-actions';
import { isStarted, isUnsent } from '../../lib/line-status';
import { isReason } from '../../lib/reason';
import type { OrderSheetProps } from '../../types';
import { LineChecks } from './line-checks';
import { ReasonField } from './reason-field';

/** Voids the whole order and frees its tables; once the kitchen has seen it, a reason is a must. */
export function CancelOrderSheet({ order, onClose }: OrderSheetProps) {
  const t = useTranslations('order.actions.cancel');
  const [reason, setReason] = useState('');
  const sent = liveLines(order).filter((line) => !isUnsent(line));
  const [madeItemIds, setMadeItemIds] = useState(sent.filter(isStarted).map(({ id }) => id));
  const cancel = useCancel(order);
  const needsReason = sent.length > 0;
  return (
    <ConfirmSheet
      isOpen
      onClose={onClose}
      title={t('title', { number: order.number })}
      description={needsReason ? t('sentHint') : t('unsentHint')}
      confirmLabel={t('confirm')}
      keepLabel={t('keep')}
      isDanger
      isDisabled={needsReason && !isReason(reason)}
      isPending={cancel.isPending}
      onConfirm={() => cancel.send({ reason: reason.trim() || undefined, madeItemIds })}
    >
      <ReasonField
        scope="order.actions.cancel"
        isNeeded={needsReason}
        value={reason}
        onChange={setReason}
      />
      {needsReason ? (
        <LineChecks
          label={t('made')}
          hint={t('madeHint')}
          lines={sent}
          value={madeItemIds}
          onChange={setMadeItemIds}
        />
      ) : null}
    </ConfirmSheet>
  );
}

function useCancel(order: OrderSheetProps['order']) {
  const t = useTranslations('order.actions.cancel');
  const router = useRouter();
  const mutation = useCancelOrder(order.id);
  const { run } = useMutationFeedback();
  const send = async (body: Parameters<typeof mutation.mutateAsync>[0]) => {
    if (await run(mutation.mutateAsync(body), t('done', { number: order.number }))) {
      router.dismissTo(HOME_PATHS[order.type]);
    }
  };
  return { send, isPending: mutation.isPending };
}
