import { addNotificationResponseReceivedListener } from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import { useTranslations } from 'use-intl';
import { registerPhone } from '../api/phone-token';
import { alertPath } from '../lib/alert-path';
import type { AlertTopic } from '../lib/alert-topics';
import { useAlertChoices } from './use-alert-choices';

/** The API reads this as "still on shift"; more often would only cost battery. */
const REFRESH_MS = 60 * 60_000;

/** Alerts on a locked phone, and what tapping one opens. */
export function usePhoneAlerts(isEnabled: boolean): void {
  const channel = useTranslations('notifications')('title');
  const { topics } = useAlertChoices();
  // As text, so the phone registers again only when a choice really changed.
  const muted = topics.flatMap(({ topic, isOn }) => (isOn ? [] : [topic])).join();
  useEffect(() => {
    if (!isEnabled) return;
    const off = muted ? (muted.split(',') as AlertTopic[]) : [];
    let lastAt = 0;
    const register = () => {
      if (Date.now() - lastAt < REFRESH_MS) return;
      lastAt = Date.now();
      void registerPhone(channel, off).catch(() => undefined);
    };
    register();
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') register();
    });
    return () => listener.remove();
  }, [isEnabled, channel, muted]);
  useOpenOnTap(isEnabled);
}

function useOpenOnTap(isEnabled: boolean): void {
  const router = useRouter();
  useEffect(() => {
    if (!isEnabled || Platform.OS === 'web') return;
    const listener = addNotificationResponseReceivedListener(({ notification }) =>
      router.navigate(alertPath(notification.request.content.data?.type)),
    );
    return () => listener.remove();
  }, [isEnabled, router]);
}
