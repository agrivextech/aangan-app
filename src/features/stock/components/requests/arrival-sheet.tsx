import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { formatQuantity, toQuantityInput } from '@/lib/format/quantity';
import { useReceiveRequest } from '../../api/use-requests';
import { sentLines, toArrival } from '../../lib/arrival';
import type { StockRequest } from '../../types';
import { AmountInput } from '../shared/amount-input';
import { ItemRow } from '../shared/item-row';

interface ArrivalSheetProps {
  request: StockRequest;
  onClose: () => void;
}

/** Check what came from the store; anything short is written off as lost on the way. */
export function ArrivalSheet({ request, onClose }: ArrivalSheetProps) {
  const t = useTranslations('stock.requests');
  const { amounts, setAmount, isValid, isPending, submit } = useArrival(request, onClose);
  return (
    <ConfirmSheet
      isOpen
      onClose={onClose}
      title={t('arrivalTitle')}
      description={t('arrivalHint')}
      confirmLabel={t('confirm')}
      isPending={isPending}
      onConfirm={() => void submit()}
    >
      <Stack>
        {sentLines(request).map(({ stockItemId, name, unit, sent }) => (
          <ItemRow
            key={stockItemId}
            name={name}
            detail={t('sent', { quantity: formatQuantity(sent ?? 0, unit) })}
          >
            <AmountInput
              label={t('arrivedOf', { name })}
              unit={unit}
              value={amounts[stockItemId] ?? ''}
              onChange={(value) => setAmount(stockItemId, value)}
            />
          </ItemRow>
        ))}
      </Stack>
      {isValid ? null : <Txt tone="danger">{t('tooMuch')}</Txt>}
    </ConfirmSheet>
  );
}

function useArrival(request: StockRequest, onDone: () => void) {
  const t = useTranslations('stock.requests');
  const receive = useReceiveRequest();
  const { run } = useMutationFeedback();
  const [amounts, setAmounts] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      sentLines(request).map((line) => [line.stockItemId, toQuantityInput(line.sent ?? 0)]),
    ),
  );
  const body = toArrival(request, amounts);
  return {
    amounts,
    setAmount: (id: string, value: string) => setAmounts((now) => ({ ...now, [id]: value })),
    isValid: body !== null,
    isPending: receive.isPending,
    submit: async () => {
      if (!body) return;
      if (await run(receive.mutateAsync({ id: request.id, body }), t('received'))) onDone();
    },
  };
}
