import { Redirect } from 'expo-router';
import { TAB_ITEMS } from '@/components/layout/nav-items';
import { useNavItems } from '@/components/layout/use-nav-items';

/** Owners land on today's numbers, waiters on the floor, the kitchen on its tickets. */
export default function Home() {
  const [first] = useNavItems(TAB_ITEMS);
  return <Redirect href={first?.href ?? '/more'} />;
}
