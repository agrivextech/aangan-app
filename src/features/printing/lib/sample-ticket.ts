import type { Ticket } from '../types';

const NO_PARTY = { name: null, pan: null, address: null, phone: null };

/** A short bill to check the paper width and the cut. */
export const sampleTicket = (product: string): Ticket => ({
  kind: 'BILL',
  heading: 'Test print',
  copyLabel: null,
  seller: { name: product, branch: '', pan: null, address: 'Printer check', phone: null },
  footer: 'If this reads well and the paper cut, the printer is ready.',
  language: 'en',
  paperWidthMm: 80,
  number: 'TEST-1',
  fiscalYear: '-',
  dateAd: new Date().toISOString().slice(0, 10),
  dateBs: '-',
  buyer: NO_PARTY,
  items: [
    { name: 'Masala tea', quantity: 2, unitPrice: 6_000, discount: 0, amount: 12_000 },
    { name: 'Chicken momo', quantity: 1, unitPrice: 25_000, discount: 0, amount: 25_000 },
  ],
  totals: {
    subtotal: 37_000,
    discount: 0,
    serviceCharge: 0,
    taxable: 0,
    exempt: 0,
    vat: 0,
    vatRateBp: 0,
    delivery: 0,
    rounding: 0,
    total: 37_000,
  },
  totalInWords: 'Rupees Three Hundred Seventy Only',
  payments: [],
  cashier: null,
  printedBy: product,
  printedAt: new Date().toISOString(),
});
