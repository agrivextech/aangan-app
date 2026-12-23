import { HeaderActions } from '@/components/layout/header-actions';
import { TablesWithRequests } from '@/features/guest-requests';

export default function TablesRoute() {
  return <TablesWithRequests actions={<HeaderActions />} />;
}
