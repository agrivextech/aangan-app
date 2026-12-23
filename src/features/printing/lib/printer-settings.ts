import { create } from 'zustand';
import { kv } from '@/lib/storage/kv';
import type { PaperWidth } from '../escpos/receipt';
import { parsePrinterAddress } from './printer-address';

export type Connection = 'none' | 'network' | 'bluetooth';

export interface PrinterSettings {
  connection: Connection;
  /** On the café's network, such as 192.168.1.50. */
  networkAddress: string;
  bluetoothAddress: string;
  paper: PaperWidth;
  /** Print bills here when no print bridge printer takes them. */
  bills: boolean;
  /** Print kitchen tickets here as they are sent. */
  kitchen: boolean;
}

const KEY = 'printer';

const DEFAULTS: PrinterSettings = {
  connection: 'none',
  networkAddress: '',
  bluetoothAddress: '',
  paper: 80,
  bills: true,
  kitchen: false,
};

/** Kept on this phone: the one at the counter prints, a waiter's usually does not. */
export const usePrinterSettings = create<PrinterSettings>()(() => DEFAULTS);

void kv
  .get<Partial<PrinterSettings>>(KEY)
  .then((saved) => saved && usePrinterSettings.setState(saved))
  .catch(() => undefined);

export function savePrinterSettings(change: Partial<PrinterSettings>): void {
  usePrinterSettings.setState(change);
  void kv.set(KEY, usePrinterSettings.getState());
}

/** A printer is chosen and there is enough to reach it by. */
export function hasPrinter({ connection, ...addresses }: PrinterSettings): boolean {
  if (connection === 'network') return !!parsePrinterAddress(addresses.networkAddress);
  return connection === 'bluetooth' && !!addresses.bluetoothAddress;
}
