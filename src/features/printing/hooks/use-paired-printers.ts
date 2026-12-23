import { useQuery } from '@tanstack/react-query';
import { PermissionsAndroid, Platform } from 'react-native';
import receiptPrinter from '../../../../modules/receipt-printer';

/** Android 12 and later ask the person before an app may talk to Bluetooth devices. */
const ASKS_FROM_API = 31;

async function mayUseBluetooth(): Promise<boolean> {
  if (Number(Platform.Version) < ASKS_FROM_API) return true;
  const answer = await PermissionsAndroid.request('android.permission.BLUETOOTH_CONNECT');
  return answer === 'granted';
}

/** Printers already paired in the phone's own Bluetooth settings. */
export function usePairedPrinters(isEnabled: boolean) {
  return useQuery({
    queryKey: ['paired-printers'],
    queryFn: async () => {
      if (!receiptPrinter || !(await mayUseBluetooth())) return [];
      return receiptPrinter.pairedDevices();
    },
    enabled: isEnabled,
    staleTime: 0,
    gcTime: 0,
    retry: false,
  });
}
