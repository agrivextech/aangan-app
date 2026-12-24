import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useRouter } from 'expo-router';
import { Menu, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';
import { Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { RAIL_WIDTH, useHasRail } from '@/hooks/use-content-width';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { TAB_ITEMS } from './nav-items';
import { useNavItems } from './use-nav-items';

/**
 * Only the sections this role can use; the current one carries the marigold rule. Along the
 * bottom under a thumb, or down the side where there is width to spare.
 */
export function TabBar({ state }: BottomTabBarProps) {
  const t = useTranslations('shell.nav');
  const router = useRouter();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isRail = useHasRail();
  const items = useNavItems(TAB_ITEMS);
  const current = state.routes[state.index]?.name;
  const tabs = [...items, MORE];
  return (
    <Stack
      accessibilityRole="tablist"
      style={[
        isRail
          ? [styles.rail, { width: RAIL_WIDTH + insets.left, paddingLeft: insets.left }]
          : styles.bar,
        isRail
          ? { paddingTop: insets.top, paddingBottom: insets.bottom }
          : { paddingBottom: insets.bottom },
        { backgroundColor: colors.surface, borderColor: colors.line },
      ]}
    >
      {tabs.map(({ href, label, icon }) => (
        <Tab
          key={label}
          icon={icon}
          text={t(label)}
          isRail={isRail}
          isCurrent={label === current}
          onPress={() => router.navigate(href)}
        />
      ))}
    </Stack>
  );
}

const MORE = { href: '/more', label: 'more', icon: Menu } as const;

interface TabProps {
  icon: LucideIcon;
  text: string;
  isRail: boolean;
  isCurrent: boolean;
  onPress: () => void;
}

function Tab({ icon: Icon, text, isRail, isCurrent, onPress }: TabProps) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: isCurrent }}
      accessibilityLabel={text}
      onPress={onPress}
      style={[
        styles.tab,
        isRail ? styles.railTab : styles.barTab,
        { borderColor: isCurrent ? colors.marigold : 'transparent' },
      ]}
    >
      <Icon size={22} color={isCurrent ? colors.ink : colors.inkMuted} />
      <Txt
        size="xs"
        weight={isCurrent ? 'semibold' : 'medium'}
        tone={isCurrent ? 'ink' : 'inkMuted'}
        numberOfLines={1}
      >
        {text}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', borderTopWidth: 1 },
  rail: { borderRightWidth: 1 },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: space(1),
    height: 62,
  },
  barTab: { flex: 1, borderTopWidth: 3, marginTop: -1 },
  // Five still fit beside a phone on its side.
  railTab: { flexShrink: 1, minHeight: 48, borderLeftWidth: 3 },
});
