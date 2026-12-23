import { formatMoney } from './money';

describe('formatMoney', () => {
  it('groups by lakh and crore', () => {
    expect(formatMoney(12345650)).toBe('Rs 1,23,456.50');
    expect(formatMoney(1234567800)).toBe('Rs 1,23,45,678.00');
  });

  it('shows zero and small amounts', () => {
    expect(formatMoney(0)).toBe('Rs 0.00');
    expect(formatMoney(5)).toBe('Rs 0.05');
  });

  it('puts a true minus before the prefix', () => {
    expect(formatMoney(-25000)).toBe('−Rs 250.00');
  });

  it('can drop the prefix and the paisa', () => {
    expect(formatMoney(12345650, { withPrefix: false })).toBe('1,23,456.50');
    expect(formatMoney(12345650, { whole: true })).toBe('Rs 1,23,457');
  });
});
