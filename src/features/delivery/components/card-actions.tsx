import { Bike, CircleCheck, ReceiptText, RotateCcw, TriangleAlert } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { useCan } from '@/features/auth';
import { billPath, kitchenProgress, type Order, paymentProgress } from '@/features/orders';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useDeliveryStep } from '../api/use-delivery-step';
import type { DeliveryStage } from '../lib/stages';

export interface CardHandlers {
  onSendOut: (order: Order) => void;
  onFail: (order: Order) => void;
}

interface CardActionsProps extends CardHandlers {
  order: Order;
  stage: DeliveryStage;
}

/** One main action per stage; taking payment sits beside it until the order is paid. */
export function CardActions({ order, stage, onSendOut, onFail }: CardActionsProps) {
  const t = useTranslations('delivery.actions');
  const can = useCan();
  const router = useRouter();
  const canMove = can('order.edit');
  const showPay = paymentProgress(order) !== 'paid' && can('bill.create');
  return (
    <>
      {canMove && stage === 'toSend' ? (
        <Button
          isWide
          icon={Bike}
          variant={kitchenProgress(order) === 'ready' ? 'primary' : 'secondary'}
          label={t('sendOut')}
          onPress={() => onSendOut(order)}
        />
      ) : null}
      {canMove && stage === 'onTheWay' ? <RoadActions order={order} onFail={onFail} /> : null}
      {canMove && stage === 'failed' ? <RetryButton order={order} /> : null}
      {showPay ? (
        <Button
          isWide
          icon={ReceiptText}
          variant={stage === 'toSettle' ? 'primary' : 'secondary'}
          label={t('takePayment')}
          onPress={() => router.push(billPath(order.id))}
        />
      ) : null}
    </>
  );
}

function useStep(order: Order) {
  const step = useDeliveryStep();
  const { run } = useMutationFeedback();
  const move = (status: 'DELIVERED' | 'PENDING', done: string) =>
    void run(step.mutateAsync({ orderId: order.id, status }), done);
  return { move, isPending: step.isPending };
}

function RoadActions({ order, onFail }: { order: Order; onFail: (order: Order) => void }) {
  const t = useTranslations('delivery.actions');
  const { move, isPending } = useStep(order);
  return (
    <>
      <Button
        isWide
        icon={CircleCheck}
        label={t('deliver')}
        isLoading={isPending}
        onPress={() => move('DELIVERED', t('delivered', { number: order.number }))}
      />
      <Button
        isWide
        variant="secondary"
        icon={TriangleAlert}
        label={t('fail')}
        onPress={() => onFail(order)}
      />
    </>
  );
}

function RetryButton({ order }: { order: Order }) {
  const t = useTranslations('delivery.actions');
  const { move, isPending } = useStep(order);
  return (
    <Button
      isWide
      icon={RotateCcw}
      label={t('retry')}
      isLoading={isPending}
      onPress={() => move('PENDING', t('retried', { number: order.number }))}
    />
  );
}
