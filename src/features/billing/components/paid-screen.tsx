import { useRouter } from 'expo-router';
import { CircleCheck, Printer } from 'lucide-react-native';
import { StyleSheet } from 'react-native';
import { useTranslations } from 'use-intl';
import { Screen, ScreenFooter } from '@/components/layout/screen';
import { Amount } from '@/components/ui/amount';
import { Button } from '@/components/ui/button';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { HOME_PATHS, type OrderType } from '@/features/orders';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { usePrintBill } from '../api/use-billing-actions';
import type { PaymentResult } from '../types';

export interface PaidScreenProps {
  result: PaymentResult;
  type: OrderType;
  /** Set when items are still unbilled after a split bill. */
  onNext?: () => void;
}

/** Change to hand back comes first: it is what the cashier acts on next. */
export function PaidScreen({ result, type, onNext }: PaidScreenProps) {
  const t = useTranslations('billing');
  const colors = useColors();
  const change = result.payments.reduce((sum, payment) => sum + (payment.change ?? 0), 0);
  return (
    <Screen
      title={t('title')}
      backTo={HOME_PATHS[type]}
      footer={<PaidActions result={result} type={type} onNext={onNext} />}
    >
      <Stack gap={3} align="center" justify="center" isGrowing pad={6}>
        <CircleCheck size={56} strokeWidth={1.5} color={colors.success} />
        <Txt size="xl" weight="semibold" align="center" accessibilityRole="header">
          {t('paid.title', { number: result.bill.number })}
        </Txt>
        <Row gap={2}>
          <Txt tone="inkMuted">{t('paid.total')}</Txt>
          <Amount paisa={result.bill.total} weight="medium" />
        </Row>
        {change > 0 ? (
          <Stack align="center" style={[styles.change, { backgroundColor: colors.marigoldTint }]}>
            <Txt weight="medium" tone="warning">
              {t('paid.change')}
            </Txt>
            <Amount paisa={change} size="display" weight="semibold" />
          </Stack>
        ) : null}
      </Stack>
    </Screen>
  );
}

function PaidActions({ result, type, onNext }: PaidScreenProps) {
  const t = useTranslations('billing.paid');
  const router = useRouter();
  return (
    <ScreenFooter>
      <PrintButton result={result} />
      {onNext ? <Button size="lg" label={t('nextBill')} onPress={onNext} /> : null}
      <Button
        size="lg"
        variant={onNext ? 'secondary' : 'primary'}
        label={t(`done.${type}`)}
        onPress={() => router.dismissTo(HOME_PATHS[type])}
      />
    </ScreenFooter>
  );
}

/** Only the first print is the original; a copy needs a manager, so it is not offered here. */
function PrintButton({ result }: { result: PaymentResult }) {
  const t = useTranslations('billing.paid');
  const print = usePrintBill();
  const { run } = useMutationFeedback();
  const isPrinted = result.bill.printCount > 0 || print.isSuccess;
  return (
    <Button
      variant="secondary"
      size="lg"
      icon={Printer}
      label={t(isPrinted ? 'wasPrinted' : 'print')}
      isDisabled={isPrinted}
      isLoading={print.isPending}
      onPress={() => void run(print.mutateAsync(result.bill.id), t('printed'))}
    />
  );
}

const styles = StyleSheet.create({
  change: {
    marginTop: space(3),
    borderRadius: radius.md,
    paddingHorizontal: space(8),
    paddingVertical: space(4),
  },
});
