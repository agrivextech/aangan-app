import { Redirect } from 'expo-router';
import { useNavItems } from '@/components/layout/use-nav-items';

/** Owners land on today's numbers, waiters on the floor, cleaners on the rooms to do. */
export default function Home() {
  const [first] = useNavItems('tabs');
  return <Redirect href={first?.href ?? '/more'} />;
}
