import { Tabs } from 'expo-router/js-tabs';
import { TabBar } from '@/components/layout/tab-bar';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
      <Tabs.Screen name="today" />
      <Tabs.Screen name="tables" />
      <Tabs.Screen name="orders" />
      <Tabs.Screen name="kitchen" />
      <Tabs.Screen name="more" />
    </Tabs>
  );
}
