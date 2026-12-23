import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';
import { control, radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { Sheet } from './sheet';
import { Stack } from './stack';
import { Txt } from './txt';

export interface MenuAction {
  key: string;
  label: string;
  icon?: LucideIcon;
  isDanger?: boolean;
  onPress: () => void;
}

export interface MenuSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  actions: MenuAction[];
}

/** What can be done to one thing, one big row each. Picking one closes the sheet. */
export function MenuSheet({ actions, onClose, ...sheet }: MenuSheetProps) {
  return (
    <Sheet onClose={onClose} {...sheet}>
      <Stack>
        {actions.map(({ key, ...action }) => (
          <ActionRow
            key={key}
            {...action}
            onPress={() => {
              onClose();
              action.onPress();
            }}
          />
        ))}
      </Stack>
    </Sheet>
  );
}

function ActionRow({ label, icon: Icon, isDanger, onPress }: Omit<MenuAction, 'key'>) {
  const colors = useColors();
  const tone = isDanger ? 'danger' : 'ink';
  return (
    <Pressable
      accessibilityRole="menuitem"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.sunken }]}
    >
      {Icon ? <Icon size={20} color={isDanger ? colors.danger : colors.inkMuted} /> : null}
      <Txt size="md" weight="medium" tone={tone}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
    minHeight: control.lg,
    marginHorizontal: -space(2),
    paddingHorizontal: space(2),
    borderRadius: radius.sm,
  },
});
