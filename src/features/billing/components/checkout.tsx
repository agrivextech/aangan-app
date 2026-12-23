import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Screen, ScreenFooter } from '@/components/layout/screen';
import { Note } from '@/components/ui/note';
import { useCan } from '@/features/auth';
import { type Order, orderPath } from '@/features/orders';
import { useTableLabel } from '@/features/tables';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import {
  type Checkout as CheckoutState,
  type CheckoutOptions,
  useCheckout,
} from '../hooks/use-checkout';
import { usePaymentEntry } from '../hooks/use-payment-entry';
import type { PaymentMethod } from '../types';
import { PayButton, PaymentPanel } from './pay/payment-panel';
import { BillSide } from './summary/bill-side';

/** From here the bill and the payment stand side by side. */
const WIDE = 900;

export interface CheckoutProps extends CheckoutOptions {
  methods: PaymentMethod[];
}

export function Checkout({ methods, ...options }: CheckoutProps) {
  const t = useTranslations('billing');
  const can = useCan();
  const checkout = useCheckout(options);
  const { due, hasCustomer, qrMethodIds, isBusy } = checkout;
  const entry = usePaymentEntry({ due, methods, hasCustomer, qrMethodIds });
  const canPay = can('payment.take');
  const footer = canPay ? (
    <ScreenFooter>
      <PayButton
        entry={entry}
        due={due}
        qrMethodIds={qrMethodIds}
        isPaying={isBusy}
        onPay={checkout.pay}
      />
    </ScreenFooter>
  ) : null;
  return (
    <Screen
      {...useTitle(options.order, checkout)}
      backTo={orderPath(options.order.id)}
      footer={footer}
    >
      <TwoSides
        bill={<BillSide checkout={checkout} />}
        pay={
          canPay ? (
            <PaymentPanel entry={entry} methods={methods} tableIds={options.order.tableIds} />
          ) : (
            <Note text={t('noPayment')} />
          )
        }
      />
    </Screen>
  );
}

function useTitle(order: Order, { bill }: CheckoutState) {
  const t = useTranslations('billing.bar');
  const table = useTableLabel(order.tableIds);
  return {
    title: table || t('order', { number: order.number }),
    detail: bill ? t('billNumber', { number: bill.number }) : t('notIssued'),
  };
}

/** One scroll on a phone; two next to each other on a tablet. */
function TwoSides({ bill, pay }: { bill: ReactNode; pay: ReactNode }) {
  const colors = useColors();
  const { width } = useWindowDimensions();
  const scroll = { keyboardShouldPersistTaps: 'handled' as const };
  if (width < WIDE) {
    return (
      <ScrollView {...scroll} contentContainerStyle={styles.body}>
        {bill}
        {pay}
      </ScrollView>
    );
  }
  return (
    <View style={styles.sides}>
      <ScrollView {...scroll} style={styles.side} contentContainerStyle={styles.body}>
        {bill}
      </ScrollView>
      <ScrollView
        {...scroll}
        style={[styles.side, styles.pay, { borderColor: colors.line }]}
        contentContainerStyle={styles.body}
      >
        {pay}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { padding: space(4), gap: space(4) },
  sides: { flex: 1, flexDirection: 'row' },
  side: { flex: 1 },
  pay: { borderLeftWidth: 1 },
});
