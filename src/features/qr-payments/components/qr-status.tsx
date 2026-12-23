import { useTranslations } from 'use-intl';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import type { QrPayment, QrStatus } from '../types';

const TONES: Record<QrStatus, BadgeTone> = {
  INITIATED: 'brand',
  SUCCESS: 'success',
  NEEDS_REVIEW: 'warning',
  EXPIRED: 'neutral',
  CANCELLED: 'neutral',
  FAILED: 'danger',
};

export function QrStatusBadge({ qr }: { qr: QrPayment }) {
  const t = useTranslations('qrPayments.status');
  if (qr.status === 'NEEDS_REVIEW' && qr.resolvedAt) return <Badge label={t('resolved')} />;
  return <Badge tone={TONES[qr.status]} label={t(qr.status)} />;
}
