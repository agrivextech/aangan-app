import { useLocalSearchParams } from 'expo-router';
import { NewTableOrderScreen } from '@/features/order-taking';

export default function NewOrderRoute() {
  const { table } = useLocalSearchParams<{ table: string }>();
  return <NewTableOrderScreen tableId={table} />;
}
