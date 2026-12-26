import { expect, it } from 'vitest';
import { isOlder } from './app-version';

it('compares versions by number', () => {
  expect(isOlder('0.9.0', '0.10')).toBe(true);
  expect(isOlder('1.2', '1.2.0')).toBe(false);
  expect(isOlder('2.0', '1.9.9')).toBe(false);
});
