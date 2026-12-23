import { requireOptionalNativeModule } from 'expo';

export interface PairedDevice {
  name: string;
  address: string;
}

interface ReceiptPrinter {
  pairedDevices: () => Promise<PairedDevice[]>;
  printOverNetwork: (host: string, port: number, data: Uint8Array) => Promise<void>;
  printOverBluetooth: (address: string, data: Uint8Array) => Promise<void>;
}

/** Null in the browser preview, which has no way to a receipt printer. */
export default requireOptionalNativeModule<ReceiptPrinter>('ReceiptPrinter');
