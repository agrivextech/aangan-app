import { HeaderActions } from '@/components/layout/header-actions';
import { TodayScreen } from '@/features/today';

export default function TodayRoute() {
  return <TodayScreen actions={<HeaderActions />} />;
}
