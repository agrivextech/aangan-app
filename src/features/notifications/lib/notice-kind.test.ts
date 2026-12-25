import { describe, expect, it } from 'vitest';
import en from '@/i18n/messages/en.json';
import ne from '@/i18n/messages/ne.json';
import { NOTICE_KINDS, noticeKindKey } from './notice-kind';

describe('noticeKindKey', () => {
  it('names the kinds the API raises', () => {
    expect(noticeKindKey('cash.difference')).toBe('cash_difference');
    expect(noticeKindKey('bill.offline_mismatch')).toBe('bill_offline_mismatch');
  });

  it('falls back for kinds it does not know', () => {
    expect(noticeKindKey('order.new')).toBe('other');
  });

  it.each([
    ['English', en],
    ['Nepali', ne],
  ])('has a name for every kind in %s', (_language, messages) => {
    const names: Record<string, string> = messages.notifications.kinds;
    expect(NOTICE_KINDS.filter((kind) => !names[noticeKindKey(kind)])).toEqual([]);
  });
});
