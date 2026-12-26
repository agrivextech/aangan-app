import { expect, it, vi } from 'vitest';
import { partOf } from './nav-items';

vi.mock('lucide-react-native', () => new Proxy({}, { get: () => null, has: () => true }));

it('knows the part of a section and of the screens inside it', () => {
  expect(partOf('/takeaway/new')).toBe('TAKEAWAY');
  expect(partOf('/attendance-setup')).toBe('ATTENDANCE');
});

it('never hides bills, checkout or the account', () => {
  for (const path of ['/bills', '/bills/1', '/checkout', '/more', '/printer', '/alerts'])
    expect(partOf(path)).toBeUndefined();
});
