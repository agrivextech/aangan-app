import receiptPrinter from '../../../../modules/receipt-printer';
import { parsePrinterAddress } from './printer-address';
import { usePrinterSettings } from './printer-settings';

/** A printer takes one document at a time, so each waits for the one before. */
let last: Promise<unknown> = Promise.resolve();

/** Rejects when the printer cannot be reached; what was sent can then go again. */
export function sendToPrinter(data: Uint8Array): Promise<void> {
  const job = last.then(() => deliver(data));
  last = job.catch(() => undefined);
  return job;
}

async function deliver(data: Uint8Array): Promise<void> {
  if (!receiptPrinter) throw new Error('No printing in the browser preview');
  const { connection, networkAddress, bluetoothAddress } = usePrinterSettings.getState();
  if (connection === 'bluetooth') {
    return receiptPrinter.printOverBluetooth(bluetoothAddress, data);
  }
  const address = parsePrinterAddress(networkAddress);
  if (!address) throw new Error('No printer address');
  return receiptPrinter.printOverNetwork(address.host, address.port, data);
}
