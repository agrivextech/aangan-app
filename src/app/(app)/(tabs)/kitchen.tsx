import { HeaderActions } from '@/components/layout/header-actions';
import { KitchenScreen } from '@/features/kitchen';

export default function KitchenRoute() {
  return <KitchenScreen actions={<HeaderActions />} />;
}
