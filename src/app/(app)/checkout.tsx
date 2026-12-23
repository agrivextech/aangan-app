import { useLocalSearchParams } from 'expo-router';
import { CheckoutScreen } from '@/features/billing';

export default function CheckoutRoute() {
  const { order } = useLocalSearchParams<{ order: string }>();
  return <CheckoutScreen key={order} orderId={order} />;
}
