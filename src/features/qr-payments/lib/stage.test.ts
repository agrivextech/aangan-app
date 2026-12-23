import type { QrStatus } from '../types';
import { allowsByHand, checkResult, clock, isOpenStage, stageOf } from './stage';

const qr = (status: QrStatus, over = {}) => ({
  status,
  qrPayload: 'code',
  scannedAt: null,
  ...over,
});
const at = (status: QrStatus, secondsLeft = 90, over = {}) =>
  stageOf({ qr: qr(status, over), hasFailed: false, secondsLeft });

describe('stageOf', () => {
  it('follows a QR from being made to being paid', () => {
    expect(stageOf({ hasFailed: false, secondsLeft: 0 })).toBe('preparing');
    expect(at('INITIATED', 90, { qrPayload: null })).toBe('preparing');
    expect(at('INITIATED')).toBe('waiting');
    expect(at('INITIATED', 60, { scannedAt: '2026-12-23T10:00:00Z' })).toBe('scanned');
    expect(at('SUCCESS', 0)).toBe('paid');
  });

  it('does not call a QR unpaid until the API has checked', () => {
    expect(at('INITIATED', 0)).toBe('checking');
    expect(at('EXPIRED', 0)).toBe('ended');
    expect(at('CANCELLED', 0)).toBe('ended');
    expect(at('NEEDS_REVIEW', 0)).toBe('review');
  });

  it('shows a QR that could not be made as failed', () => {
    expect(at('FAILED')).toBe('failed');
    expect(stageOf({ hasFailed: true, secondsLeft: 0 })).toBe('failed');
  });

  it('never offers recording by hand while the guest can still pay', () => {
    expect(allowsByHand('waiting')).toBe(false);
    expect(allowsByHand('scanned')).toBe(false);
    expect(isOpenStage('scanned')).toBe(true);
    expect(isOpenStage('ended')).toBe(false);
  });
});

describe('clock', () => {
  it('reads as minutes and seconds', () => {
    expect([120, 95, 9, 0].map(clock)).toEqual(['2:00', '1:35', '0:09', '0:00']);
  });
});

describe('checkResult', () => {
  it('never says unpaid about money that came in', () => {
    expect(checkResult({ status: 'SUCCESS', reviewReason: null })).toBe('foundPaid');
    expect(checkResult({ status: 'NEEDS_REVIEW', reviewReason: 'BILL_SETTLED' })).toBe(
      'foundReview',
    );
    expect(checkResult({ status: 'NEEDS_REVIEW', reviewReason: 'UNCONFIRMED' })).toBe(
      'unconfirmed',
    );
    expect(checkResult({ status: 'EXPIRED', reviewReason: null })).toBe('notPaid');
  });
});
