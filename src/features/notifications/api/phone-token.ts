import {
  AndroidImportance,
  getDevicePushTokenAsync,
  requestPermissionsAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
} from 'expo-notifications';
import { Platform } from 'react-native';
import { api } from '@/lib/api/client';
import type { AlertTopic } from '../lib/alert-topics';

let registered: string | null = null;

/**
 * Tells the API where to reach this phone while the app is closed. A phone without
 * Google services, or a build without a Firebase key, has no address: alerts then show
 * only inside the app.
 */
export async function registerPhone(channelName: string, muted: AlertTopic[]): Promise<void> {
  if (Platform.OS === 'web') return;
  // While the app is open its own lists and sounds say it already.
  setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: false,
      shouldShowList: false,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
  await setNotificationChannelAsync('default', {
    name: channelName,
    importance: AndroidImportance.HIGH,
  });
  const { granted } = await requestPermissionsAsync();
  if (!granted) return;
  const { data } = await getDevicePushTokenAsync();
  const token = String(data);
  await api.POST('/v1/notifications/phone', { body: { token, muted } });
  registered = token;
}

/** Before signing out, so the next person does not get this one's alerts. */
export async function forgetPhone(): Promise<void> {
  if (!registered) return;
  const token = registered;
  registered = null;
  await api.POST('/v1/notifications/phone/remove', { body: { token } });
}
