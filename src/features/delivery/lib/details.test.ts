import { describe, expect, it } from 'vitest';
import { type DetailsDraft, detailsProblems, EMPTY_DRAFT, toDetails } from './details';

const draft = (extra: Partial<DetailsDraft>): DetailsDraft => ({ ...EMPTY_DRAFT, ...extra });

describe('detailsProblems', () => {
  it('needs a phone and address for our own rider', () => {
    expect(detailsProblems(draft({}))).toEqual(['phone', 'address']);
    expect(detailsProblems(draft({ phone: '984-100 0222', address: 'Baneshwor' }))).toEqual([]);
  });

  it('asks nothing of a partner order but checks what is typed', () => {
    expect(detailsProblems(draft({ partnerId: 'p1' }))).toEqual([]);
    expect(detailsProblems(draft({ partnerId: 'p1', phone: '12' }))).toEqual(['phone']);
  });

  it('rejects a charge that is not an amount', () => {
    expect(detailsProblems(draft({ partnerId: 'p1', charge: 'abc' }))).toEqual(['charge']);
  });
});

describe('toDetails', () => {
  it('sends paisa and a clean phone, and drops blanks', () => {
    const details = toDetails(
      draft({ phone: '984 100 0222', address: ' Baneshwor ', charge: '100', partnerRef: 'X1' }),
    );
    expect(details).toEqual({
      customerId: undefined,
      deliveryPartnerId: undefined,
      partnerOrderRef: undefined,
      deliveryPhone: '9841000222',
      deliveryAddress: 'Baneshwor',
      deliveryCharge: 10000,
      note: undefined,
    });
  });

  it('keeps the partner reference only for partner orders', () => {
    expect(toDetails(draft({ partnerId: 'p1', partnerRef: 'FM-88' }), 'c1')).toMatchObject({
      customerId: 'c1',
      deliveryPartnerId: 'p1',
      partnerOrderRef: 'FM-88',
    });
  });
});
