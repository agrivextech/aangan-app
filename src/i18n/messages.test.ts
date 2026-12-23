import en from './messages/en.json';
import ne from './messages/ne.json';

function keysOf(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    keysOf(child, prefix ? `${prefix}.${key}` : key),
  );
}

describe('messages', () => {
  it('has the same keys in English and Nepali', () => {
    expect(keysOf(ne).sort()).toEqual(keysOf(en).sort());
  });
});
