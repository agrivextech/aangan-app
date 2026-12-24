import { refresh } from '@react-native-community/netinfo';
import {
  Accuracy,
  getCurrentPositionAsync,
  requestForegroundPermissionsAsync,
} from 'expo-location';
import { ApiError } from '@/lib/api/api-error';

export interface Wifi {
  name: string;
  bssid: string;
}

export interface Spot {
  latitude: number;
  longitude: number;
  /** Metres it may be off by. */
  accuracy: number;
  isFake: boolean;
}

/** Indoors a phone can look for satellites without end. */
const SPOT_TIMEOUT_MS = 12_000;
/** What Android answers when it will not say which router this is. */
const HIDDEN_BSSID = '02:00:00:00:00:00';

/** Android tells neither the place nor the name of the Wi-Fi without this permission. */
async function askToLook(): Promise<void> {
  const { granted } = await requestForegroundPermissionsAsync();
  if (!granted) throw new ApiError(0, { code: 'LOCATION_DENIED' });
}

const after = (ms: number) => new Promise<null>((resolve) => setTimeout(() => resolve(null), ms));

async function readSpot(): Promise<Spot | null> {
  const reading = getCurrentPositionAsync({ accuracy: Accuracy.High }).catch(() => null);
  const found = await Promise.race([reading, after(SPOT_TIMEOUT_MS)]);
  if (!found) return null;
  const { latitude, longitude, accuracy } = found.coords;
  return { latitude, longitude, accuracy: accuracy ?? 0, isFake: !!found.mocked };
}

async function readWifi(): Promise<Wifi | null> {
  const state = await refresh().catch(() => null);
  if (state?.type !== 'wifi') return null;
  const { ssid, bssid } = state.details;
  return bssid && bssid !== HIDDEN_BSSID ? { name: ssid ?? bssid, bssid } : null;
}

export async function spotNow(): Promise<Spot> {
  await askToLook();
  const spot = await readSpot();
  if (!spot) throw new ApiError(0, { code: 'PUNCH_PLACE_UNSURE' });
  return spot;
}

export async function wifiNow(): Promise<Wifi> {
  await askToLook();
  const wifi = await readWifi();
  if (!wifi) throw new ApiError(0, { code: 'WIFI_NOT_FOUND' });
  return wifi;
}

/** Everything that says whether this phone is at the café. Either half may be missing. */
export async function whereabouts() {
  await askToLook();
  const [spot, wifi] = await Promise.all([readSpot(), readWifi()]);
  return { ...spot, wifiBssid: wifi?.bssid };
}
