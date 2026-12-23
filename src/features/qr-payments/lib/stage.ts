import type { QrPayment } from '../types';

/** What the cashier should see and do next while a guest pays by QR. */
export type QrStage =
  'preparing' | 'failed' | 'waiting' | 'scanned' | 'checking' | 'paid' | 'ended' | 'review';

export interface StageInput {
  qr?: Pick<QrPayment, 'status' | 'qrPayload' | 'scannedAt'>;
  hasFailed: boolean;
  secondsLeft: number;
}

export function stageOf({ qr, hasFailed, secondsLeft }: StageInput): QrStage {
  if (hasFailed || qr?.status === 'FAILED') return 'failed';
  if (!qr) return 'preparing';
  if (qr.status === 'SUCCESS') return 'paid';
  if (qr.status === 'NEEDS_REVIEW') return 'review';
  if (qr.status !== 'INITIATED') return 'ended';
  if (!qr.qrPayload) return 'preparing';
  // The code has run out; the API is asking Fonepay one last time.
  if (secondsLeft === 0) return 'checking';
  return qr.scannedAt ? 'scanned' : 'waiting';
}

/** The guest can still pay, so the QR must be ended before moving on. */
export const isOpenStage = (stage: QrStage) =>
  ['preparing', 'waiting', 'scanned', 'checking'].includes(stage);

/** Automatic confirmation is not coming, so a cashier may record it by hand. */
export const allowsByHand = (stage: QrStage) =>
  ['failed', 'checking', 'ended', 'review'].includes(stage);

/** 95 is "1:35". */
export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** What to tell whoever asked Fonepay again; money put aside is still money received. */
export function checkResult({ status, reviewReason }: Pick<QrPayment, 'status' | 'reviewReason'>) {
  if (status === 'SUCCESS') return 'foundPaid';
  if (status !== 'NEEDS_REVIEW') return 'notPaid';
  return reviewReason === 'UNCONFIRMED' ? 'unconfirmed' : 'foundReview';
}
