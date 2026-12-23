import { useLocalSearchParams } from 'expo-router';
import { OrderScreen } from '@/features/order-taking';

export default function OrderRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <OrderScreen orderId={id} />;
}
