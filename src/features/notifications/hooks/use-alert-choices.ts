import { useMemo } from 'react';
import { useCan } from '@/features/auth';
import { usePreferences } from '@/lib/storage/preferences';
import { isTopicOn, topicsFor, type AlertTopic } from '../lib/alert-topics';

/** What this person can be told on this phone, and what they want to hear. */
export function useAlertChoices() {
  const can = useCan();
  const { alerts, set } = usePreferences();
  const topics = useMemo(
    () => topicsFor(can).map((topic) => ({ topic, isOn: isTopicOn(topic, alerts, can) })),
    [alerts, can],
  );
  const change = (topic: AlertTopic, isOn: boolean) =>
    set({ alerts: { ...alerts, [topic]: isOn } });
  return { topics, change };
}
