import { RequestsButton } from '@/features/guest-requests';
import { NotificationButton } from '@/features/notifications';

/** On every tab: guests waiting and alerts should not depend on who looks where. */
export function HeaderActions() {
  return (
    <>
      <RequestsButton />
      <NotificationButton />
    </>
  );
}
