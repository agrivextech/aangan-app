import { describe, expect, it } from 'vitest';
import { refundSchema, toRefund } from './refund.schema';

const base = { amount: '100', paymentMethodId: 'm1', needsCode: false, reference: '' };

describe('refundSchema', () => {
  it('turns rupees into paisa and drops an empty reference', () => {
    const values = refundSchema(20_000).parse(base);
    expect(toRefund(values, 'c1')).toEqual({
      clientId: 'c1',
      paymentMethodId: 'm1',
      amount: 10_000,
    });
  });

  it('refuses more than is left to refund, and zero', () => {
    const tooMuch = refundSchema(5_000).safeParse(base);
    expect(tooMuch.error?.issues[0]?.message).toBe('moreThanRefundable');
    const zero = refundSchema(5_000).safeParse({ ...base, amount: '0' });
    expect(zero.error?.issues[0]?.message).toBe('positive');
  });

  it('asks for the voucher code when refunding onto a gift voucher', () => {
    const parsed = refundSchema(20_000).safeParse({ ...base, needsCode: true });
    expect(parsed.error?.issues[0]?.message).toBe('voucherCode');
  });
});
