import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useRouter } from 'expo-router';
import { Menu, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';
import { Row } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { TAB_ITEMS } from './nav-items';
import { useNavItems } from './use-nav-items';

/** Only the sections this role can use; the current one carries the marigold rule on top. */
export function TabBar({ state }: BottomTabBarProps) {
  const t = useTranslations('shell.nav');
  const router = useRouter();
  const colors = useColors();
  const { bottom } = useSafeAreaInsets();
  const items = useNavItems(TAB_ITEMS);
  const current = state.routes[state.index]?.name;
  const tabs = [...items, MORE];
  return (
    <Row
      accessibilityRole="tablist"
      style={[
        styles.bar,
        { paddingBottom: bottom, backgroundColor: colors.surface, borderColor: colors.line },
      ]}
    >
      {tabs.map(({ href, label, icon }) => (
        <Tab
          key={label}
          icon={icon}
          text={t(label)}
          isCurrent={label === current}
          onPress={() => router.navigate(href)}
        />
      ))}
    </Row>
  );
}

const MORE = { href: '/more', label: 'more', icon: Menu } as const;

interface TabProps {
  icon: LucideIcon;
  text: string;
  isCurrent: boolean;
  onPress: () => void;
}

function Tab({ icon: Icon, text, isCurrent, onPress }: TabProps) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: isCurrent }}
      accessibilityLabel={text}
      onPress={onPress}
      style={[styles.tab, { borderColor: isCurrent ? colors.marigold : 'transparent' }]}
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
  bar: { borderTopWidth: 1 },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space(1),
    height: 62,
    borderTopWidth: 3,
    marginTop: -1,
  },
});
