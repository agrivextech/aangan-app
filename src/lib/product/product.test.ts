import { BUILT_IN, renamed, type Product } from './product';

const chowk: Product = { ...BUILT_IN, nameEn: 'Chowk $&', nameNe: 'चोक' };

describe('the product name in the texts', () => {
  const messages = { a: { b: 'Ask Aangan, or open Aangan.' }, c: '{count} left' };

  it('leaves the texts alone while the name is as it came', () => {
    expect(renamed(messages, BUILT_IN, 'en')).toBe(messages);
  });

  it('puts the new name everywhere, in the language of the texts', () => {
    expect(renamed(messages, chowk, 'en').a.b).toBe('Ask Chowk $&, or open Chowk $&.');
    expect(renamed({ a: 'आँगनको खाता' }, chowk, 'ne')).toEqual({ a: 'चोकको खाता' });
  });
});
