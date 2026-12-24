import { usePathname } from 'expo-router';
import { AppState } from 'react-native';
import { useTranslations } from 'use-intl';
import { toast } from '@/components/ui/toast-store';
import { useChime } from '@/hooks/use-chime';
import type { components } from '@/lib/api/schema';
import { isUrgent, urgentTopic } from '../lib/alert-topics';
import { useAlertChoices } from './use-alert-choices';

type Alert = Pick<components['schemas']['NotificationDto'], 'type' | 'title'>;

const EVENTS = ['alert.raised', 'notification.created'];

/** Chimes and says what is waiting while the app is open; a closed one gets a push instead. */
export function useUrgentAlerts(): (event: string, data: unknown) => void {
  const t = useTranslations('notifications.urgent');
  const play = useChime();
  const pathname = usePathname();
  const { topics } = useAlertChoices();
  return (event, data) => {
    if (!EVENTS.includes(event) || AppState.currentState !== 'active') return;
    const { type, title } = data as Alert;
    if (!isUrgent(type)) return;
    // The kitchen screen chimes for its own station.
    if (type === 'kot.new' && pathname === '/kitchen') return;
    if (!topics.some(({ topic, isOn }) => isOn && topic === urgentTopic(type))) return;
    play();
    toast.alert(t(type.replace('.', '_') as 'kot_new', { title }));
  };
}
