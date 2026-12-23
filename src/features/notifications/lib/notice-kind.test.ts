import { describe, expect, it } from 'vitest';
import { noticeKindKey } from './notice-kind';

describe('noticeKindKey', () => {
  it('names the kinds the API raises', () => {
    expect(noticeKindKey('cash.difference')).toBe('cash_difference');
    expect(noticeKindKey('bill.offline_mismatch')).toBe('bill_offline_mismatch');
  });

  it('falls back for kinds it does not know', () => {
    expect(noticeKindKey('order.new')).toBe('other');
  });
});
