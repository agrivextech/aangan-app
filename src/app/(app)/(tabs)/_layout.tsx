import { Tabs } from 'expo-router/js-tabs';
import { partGate } from '@/components/layout/part-gate';
import { TabBar } from '@/components/layout/tab-bar';
import { BesideRail, useHasRail } from '@/hooks/use-content-width';

export default function TabsLayout() {
  const hasRail = useHasRail();
  return (
    <BesideRail value={hasRail}>
      <Tabs
        screenLayout={partGate}
        screenOptions={{ headerShown: false, tabBarPosition: hasRail ? 'left' : 'bottom' }}
        tabBar={(props) => <TabBar {...props} />}
      >
        <Tabs.Screen name="today" />
        <Tabs.Screen name="tables" />
        <Tabs.Screen name="orders" />
        <Tabs.Screen name="kitchen" />
        <Tabs.Screen name="front-desk" />
        <Tabs.Screen name="housekeeping" />
        <Tabs.Screen name="more" />
      </Tabs>
    </BesideRail>
  );
}
