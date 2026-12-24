import { StyleSheet } from 'react-native';
import { useFormatter, useTranslations } from 'use-intl';
import { Amount } from '@/components/ui/amount';
import { Button } from '@/components/ui/button';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { useCheckQr } from '../api/use-qr-payments';
import { checkResult } from '../lib/stage';
import type { QrPayment } from '../types';
import { QrStatusBadge } from './qr-status';

/** One QR: which bill, how it ended, and a way to ask Fonepay again if a guest says they paid. */
export function QrRow({ qr }: { qr: QrPayment }) {
  const t = useTranslations('qrPayments.list');
  const colors = useColors();
  return (
    <Stack
      gap={2}
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}
    >
      <Row gap={3} justify="space-between">
        <Txt size="md" weight="semibold">
          {qr.billNumber ? t('bill', { number: qr.billNumber }) : t('noBill')}
        </Txt>
        <Amount paisa={qr.paidAmount ?? qr.amount} size="md" weight="semibold" />
      </Row>
      <Row gap={3} justify="space-between">
        <Stack isGrowing gap={1}>
          <Details qr={qr} />
          <QrStatusBadge qr={qr} />
        </Stack>
        <CheckButton qr={qr} />
      </Row>
    </Stack>
  );
}

function Details({ qr }: { qr: QrPayment }) {
  const t = useTranslations('qrPayments.list');
  const format = useFormatter();
  const parts = [
    format.dateTime(new Date(qr.paidAt ?? qr.createdAt), { hour: 'numeric', minute: '2-digit' }),
    qr.startedByName,
    qr.status === 'SUCCESS' && qr.providerRef ? t('reference', { ref: qr.providerRef }) : null,
    qr.isTest ? t('test') : null,
  ];
  return (
    <Txt size="sm" tone="inkMuted">
      {parts.filter(Boolean).join(', ')}
    </Txt>
  );
}

function CheckButton({ qr }: { qr: QrPayment }) {
  const t = useTranslations('qrPayments.list');
  const check = useCheckQr();
  const { onSuccess, onError } = useMutationFeedback();
  const isUnconfirmed = qr.reviewReason === 'UNCONFIRMED' && !qr.resolvedAt;
  const canCheck = ['INITIATED', 'EXPIRED', 'CANCELLED'].includes(qr.status) || isUnconfirmed;
  if (!canCheck) return null;
  return (
    <Button
      variant="secondary"
      label={t('check')}
      accessibilityLabel={t('checkLabel', { number: qr.billNumber ?? '' })}
      isLoading={check.isPending}
      onPress={() =>
        check.mutate(qr.id, {
          onSuccess: (checked) => onSuccess(t(checkResult(checked))),
          onError,
        })
      }
    />
  );
}

const styles = StyleSheet.create({
  card: { flexGrow: 1, borderWidth: 1, borderRadius: radius.md, padding: space(3.5) },
});
