import { useLocalSearchParams } from 'expo-router';
import { BillScreen } from '@/features/sales';

export default function BillRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <BillScreen key={id} id={id} />;
}
