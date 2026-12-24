import { expect, it, vi } from 'vitest';
import { phoneAgent } from './phone-agent';

vi.mock('expo-constants', () => ({ default: { expoConfig: { version: '1.2.0' } } }));

it('names the phone in letters a header can carry', () => {
  expect(phoneAgent({ Brand: 'samsung', Model: 'SM-A155F' })).toBe(
    'AanganApp/1.2.0 (samsung SM-A155F)',
  );
  expect(phoneAgent({ Brand: 'रेडमी', Model: 'Note (5G)' })).toBe('AanganApp/1.2.0 (Note 5G)');
  expect(phoneAgent({})).toBe('AanganApp/1.2.0 (Android)');
});
