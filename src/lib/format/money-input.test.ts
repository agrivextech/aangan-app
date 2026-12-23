import { parseRupees, toRupeesInput } from './money-input';

describe('parseRupees', () => {
  it.each([
    ['150', 15000],
    ['150.5', 15050],
    ['150.05', 15005],
    ['1,250.00', 125000],
    [' 0 ', 0],
  ])('reads %s as %i paisa', (input, paisa) => {
    expect(parseRupees(input)).toBe(paisa);
  });

  it.each(['', '-5', '1.234', 'abc', '1e3'])('rejects %s', (input) => {
    expect(parseRupees(input)).toBeNull();
  });
});

describe('toRupeesInput', () => {
  it('drops zero paisa and pads the rest', () => {
    expect(toRupeesInput(15000)).toBe('150');
    expect(toRupeesInput(15005)).toBe('150.05');
    expect(toRupeesInput(0)).toBe('0');
  });
});
