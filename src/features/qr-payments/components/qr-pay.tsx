import { useKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';
import { ScrollView } from 'react-native';
import { useTranslations } from 'use-intl';
import { Screen, ScreenFooter } from '@/components/layout/screen';
import { Amount } from '@/components/ui/amount';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useBackHandler } from '@/hooks/use-back-handler';
import { formatMoney } from '@/lib/format/money';
import { space } from '@/theme/tokens';
import { type QrSession, useQrSession } from '../hooks/use-qr-session';
import { allowsByHand } from '../lib/stage';
import { QrStageView } from './qr-stage-view';

export interface QrPayProps {
  billId: string;
  billNumber: string;
  amount: number;
  /** For the staff, asked for in the same QR. */
  tip?: number;
  clientId: string;
  onPaid: () => void;
  /** Back to the bill, to take the money another way. */
  onStop: () => void;
  /** The cashier has seen the payment and records it without Fonepay. */
  onByHand: () => void;
}

/** The whole screen is for the guest: the amount and one code to scan. */
export function QrPay({ billNumber, onPaid, onStop, onByHand, ...options }: QrPayProps) {
  useKeepAwake();
  const t = useTranslations('qrPayments.pay');
  const session = useQrSession({ ...options, onPaid });
  const isPaid = session.stage === 'paid';
  useEffect(() => {
    if (isPaid) onPaid();
    // Only the change to paid matters; the parent ignores a repeat.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPaid]);
  // The phone's back button ends the QR too, so it cannot be paid unseen.
  useBackHandler(true, () => void session.leave(onStop));
  return (
    <Screen
      title={t('title', { number: billNumber })}
      footer={<QrActions session={session} onStop={onStop} onByHand={onByHand} />}
    >
      <ScrollView
        contentContainerStyle={{ alignItems: 'center', gap: space(5), padding: space(5) }}
      >
        <Stack align="center" gap={1}>
          <Amount paisa={options.amount + (options.tip ?? 0)} size="display" weight="semibold" />
          {options.tip ? (
            <Txt tone="inkMuted">{t('withTip', { amount: formatMoney(options.tip) })}</Txt>
          ) : null}
          {session.qr?.isTest ? <Badge tone="warning" label={t('test')} /> : null}
        </Stack>
        <QrStageView session={session} />
      </ScrollView>
    </Screen>
  );
}

interface QrActionsProps extends Pick<QrPayProps, 'onStop' | 'onByHand'> {
  session: QrSession;
}

function QrActions({ session, onStop, onByHand }: QrActionsProps) {
  const t = useTranslations('qrPayments.pay');
  const { stage, isLeaving } = session;
  const canRestart = stage === 'ended' || stage === 'failed';
  const canCheck = stage === 'waiting' || stage === 'scanned' || stage === 'checking';
  return (
    <ScreenFooter>
      {canRestart ? <Button size="lg" label={t('newQr')} onPress={session.restart} /> : null}
      {canCheck ? (
        <Button
          size="lg"
          variant="secondary"
          label={t('checkNow')}
          isLoading={session.isChecking}
          isDisabled={isLeaving}
          onPress={session.checkNow}
        />
      ) : null}
      {allowsByHand(stage) ? (
        <Button
          size="lg"
          variant="secondary"
          label={t('byHand')}
          isDisabled={isLeaving}
          onPress={() => void session.leave(onByHand)}
        />
      ) : null}
      <Button
        size="lg"
        variant="ghost"
        label={t('otherWay')}
        isLoading={isLeaving}
        onPress={() => void session.leave(onStop)}
      />
    </ScreenFooter>
  );
}
