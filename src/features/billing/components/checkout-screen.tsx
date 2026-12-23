import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Screen } from '@/components/layout/screen';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { SkeletonList } from '@/components/ui/skeleton';
import { HOME_PATHS, type Order, orderPath, useOrder } from '@/features/orders';
import { useErrorMessage } from '@/i18n/use-error-message';
import { useOrderBills, usePaymentMethods } from '../api/use-billing-data';
import { billableLines } from '../lib/split';
import type { PaymentResult, QrCollection } from '../types';
import { Checkout, type CheckoutProps } from './checkout';
import { PaidScreen } from './paid-screen';
import { QrCollect } from './qr-collect';

function useCheckoutData(orderId: string) {
  const order = useOrder(orderId);
  const bills = useOrderBills(orderId);
  const methods = usePaymentMethods();
  const failed = [order, bills, methods].find((query) => query.isError && !query.data);
  return {
    order: order.data,
    bills: bills.data,
    methods: methods.data,
    error: failed?.error ?? null,
    retry: () => void Promise.all([order.refetch(), bills.refetch(), methods.refetch()]),
  };
}

/** Each split bill gets a fresh checkout, so nothing from the last one carries over. */
export function CheckoutScreen({ orderId }: { orderId: string }) {
  const data = useCheckoutData(orderId);
  const [paid, setPaid] = useState<PaymentResult | null>(null);
  const [round, setRound] = useState(0);
  const [collection, setCollection] = useState<QrCollection | null>(null);
  const { order, bills } = data;
  const hasMore = order?.status === 'OPEN' && billableLines(order, bills ?? []).length > 0;
  const next = () => {
    setPaid(null);
    setRound(round + 1);
  };
  if (paid) {
    const type = order?.type ?? 'DINE_IN';
    return <PaidScreen result={paid} type={type} onNext={hasMore ? next : undefined} />;
  }
  // Before anything read from the order: a paid QR closes it while this is still up.
  if (collection) {
    return (
      <QrCollect
        collection={collection}
        onDone={(result) => {
          setCollection(null);
          setPaid(result);
        }}
        onStop={() => setCollection(null)}
      />
    );
  }
  return (
    <CheckoutBody
      key={round}
      orderId={orderId}
      data={data}
      onPaid={setPaid}
      onCollect={setCollection}
    />
  );
}

interface CheckoutBodyProps extends Pick<CheckoutProps, 'onPaid' | 'onCollect'> {
  orderId: string;
  data: ReturnType<typeof useCheckoutData>;
}

function CheckoutBody({ orderId, data, ...handlers }: CheckoutBodyProps) {
  const t = useTranslations('billing');
  const errorMessage = useErrorMessage();
  const { order, bills, methods, error } = data;
  if (order && bills && methods) {
    const isPaid = bills.every((bill) => bill.paymentStatus === 'PAID');
    if (isPaid && order.status !== 'OPEN') return <Settled order={order} />;
    return <Checkout order={order} bills={bills} methods={methods} {...handlers} />;
  }
  return (
    <Screen title={t('title')} backTo={orderPath(orderId)}>
      {error ? (
        <EmptyState
          title={errorMessage(error)}
          action={<Button label={t('retry')} onPress={data.retry} />}
        />
      ) : (
        <SkeletonList />
      )}
    </Screen>
  );
}

function Settled({ order }: { order: Order }) {
  const t = useTranslations('billing');
  const router = useRouter();
  const home = HOME_PATHS[order.type];
  return (
    <Screen title={t('title')} backTo={home}>
      <EmptyState
        title={t('settled')}
        action={
          <Button label={t(`paid.done.${order.type}`)} onPress={() => router.dismissTo(home)} />
        }
      />
    </Screen>
  );
}
