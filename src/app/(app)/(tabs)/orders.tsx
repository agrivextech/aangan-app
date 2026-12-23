import { HeaderActions } from '@/components/layout/header-actions';
import { OrdersScreen } from '@/features/order-list';

export default function OrdersRoute() {
  return <OrdersScreen actions={<HeaderActions />} />;
}
