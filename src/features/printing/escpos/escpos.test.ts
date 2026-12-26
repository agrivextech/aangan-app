import { describe, expect, it } from 'vitest';
import { sampleTicket } from '../lib/sample-ticket';
import { parsePrinterAddress } from '../lib/printer-address';
import type { PrintableKot } from '../types';
import { invoiceBytes } from './invoice';
import { kotBytes } from './kot';
import { columns, toAscii, wrap } from './text';

/** The printed text, with the printer's control codes taken out. */
function linesOf(data: Uint8Array): string[] {
  const kept: number[] = [];
  for (let i = 0; i < data.length; i++) {
    const [byte = 0, next] = [data[i], data[i + 1]];
    if (byte === 0x1b) i += next === 0x40 ? 1 : 2;
    else if (byte === 0x1d) i += next === 0x56 ? 3 : 2;
    else kept.push(byte);
  }
  return String.fromCharCode(...kept).split('\n');
}

const kot: PrintableKot = {
  number: 14,
  orderNumber: 52,
  orderType: 'DINE_IN',
  tables: ['T4'],
  orderNote: 'Birthday',
  createdAt: '2026-12-19T08:20:00.000Z',
  items: [
    { name: 'Buff momo', nameNe: 'मम', quantity: 2, note: 'Extra achar', addons: ['Cheese'] },
    { name: 'Gone', nameNe: null, quantity: 1, note: null, addons: [], status: 'CANCELLED' },
  ],
};

describe('plain text for receipt printers', () => {
  it('folds symbols a printer lacks and leaves out Devanagari', () => {
    expect(toAscii('2 × Café crème − 10 मम')).toBe('2 x Cafe creme - 10');
  });

  it('wraps on spaces and pushes amounts to the edge', () => {
    expect(wrap('Chicken chilli momo', 10)).toEqual(['Chicken', 'chilli', 'momo']);
    expect(columns('Total', '370.00', 16)).toEqual(['Total     370.00']);
  });
});

describe('bills', () => {
  it.each([
    [80, 48],
    [58, 32],
  ] as const)('fit %i mm paper and end with a cut', (paper, width) => {
    const data = invoiceBytes(sampleTicket('Aangan'), paper);
    const lines = linesOf(data);
    expect(Math.max(...lines.map((line) => line.length))).toBe(width);
    expect(lines.some((line) => /^Total +Rs 370\.00$/.test(line))).toBe(true);
    expect([...data.slice(-4)]).toEqual([0x1d, 0x56, 66, 3]);
  });

  it('labels VAT with the rate the bill was issued at', () => {
    const ticket = sampleTicket('Aangan');
    const totals = { ...ticket.totals, vat: 5_550, vatRateBp: 1500 };
    expect(linesOf(invoiceBytes({ ...ticket, totals }, 80)).join('\n')).toMatch(/VAT 15% +55\.50/);
  });
});

describe('kitchen tickets', () => {
  it('show the table, Nepal time and what to cook, without cancelled dishes', () => {
    const text = linesOf(kotBytes(kot, 80)).join('\n');
    for (const part of ['KOT 14', 'Table T4', '14:05', '2 x Buff momo', '+ Cheese', 'Birthday'])
      expect(text).toContain(part);
    expect(text).not.toContain('Gone');
  });

  it('print without numbers while offline', () => {
    const text = linesOf(kotBytes({ ...kot, number: null, orderNumber: null }, 58)).join('\n');
    expect(text).toContain('Offline KOT');
    expect(text).not.toContain('Order');
  });
});

describe('printer address', () => {
  it('reads an address with or without a port', () => {
    expect(parsePrinterAddress('192.168.1.50')).toEqual({ host: '192.168.1.50', port: 9100 });
    expect(parsePrinterAddress(' 10.0.0.7:9101 ')).toEqual({ host: '10.0.0.7', port: 9101 });
  });

  it('refuses what is not one', () => {
    for (const text of ['', '192.168.1', '192.168.1.300', '1.2.3.4:0', 'printer'])
      expect(parsePrinterAddress(text)).toBeNull();
  });
});
