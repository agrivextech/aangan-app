import { beforeEach, describe, expect, it, vi } from 'vitest';

const print = vi.fn();
vi.mock('../../../../modules/receipt-printer', () => ({ default: { printOverNetwork: print } }));
vi.mock('@/lib/storage/kv', () => ({
  kv: { get: async () => undefined, set: async () => undefined },
}));

const { usePrinterSettings } = await import('./printer-settings');
const { printAgain, printOrKeep, usePrintTrouble } = await import('./print-trouble');

const bill = Uint8Array.of(1);
const ticket = Uint8Array.of(2);

describe('receipts that did not print', () => {
  beforeEach(() => {
    print.mockReset();
    usePrinterSettings.setState({ connection: 'network', networkAddress: '192.168.1.50' });
  });

  it('are kept in order and go again when asked', async () => {
    print.mockRejectedValue(new Error('unreachable'));
    await Promise.all([printOrKeep(bill), printOrKeep(ticket)]);
    expect(usePrintTrouble.getState().unprinted).toEqual([bill, ticket]);
    print.mockReset().mockResolvedValue(undefined);
    await printAgain();
    expect(print.mock.calls).toEqual([
      ['192.168.1.50', 9100, bill],
      ['192.168.1.50', 9100, ticket],
    ]);
    expect(usePrintTrouble.getState().unprinted).toEqual([]);
  });
});
