import { Bell } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTranslations } from 'use-intl';
import { IconButton } from '@/components/ui/icon-button';
import { useUnreadCount } from '../api/use-notifications';

export const ALERTS_PATH = '/alerts';

/** Alerts meant for this person, with the unread count on the bell. */
export function NotificationButton() {
  const t = useTranslations('notifications');
  const router = useRouter();
  const unread = useUnreadCount().data ?? 0;
  return (
    <IconButton
      icon={Bell}
      label={unread ? t('bellUnread', { count: unread }) : t('bell')}
      count={unread}
      onPress={() => router.push(ALERTS_PATH)}
    />
  );
}
