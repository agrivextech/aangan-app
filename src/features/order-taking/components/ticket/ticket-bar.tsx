import { ReceiptText } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';
import { Amount } from '@/components/ui/amount';
import { Txt } from '@/components/ui/txt';
import { control, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import type { OrderTicket } from '../../api/use-order-ticket';

/** The ticket's total stays in reach while the menu fills the screen. */
export function TicketBar({ ticket, onOpen }: { ticket: OrderTicket; onOpen: () => void }) {
  const t = useTranslations('order.ticket');
  const colors = useColors();
  const { bottom } = useSafeAreaInsets();
  const hasNew = ticket.waiting > 0;
  const tone = hasNew ? 'onBrand' : 'ink';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onOpen}
      style={[
        styles.bar,
        {
          paddingBottom: bottom,
          minHeight: control.lg + bottom + space(2),
          backgroundColor: hasNew ? colors.brand : colors.surface,
          borderColor: hasNew ? colors.brand : colors.line,
        },
      ]}
    >
      <ReceiptText size={20} color={colors[tone]} />
      <Txt size="md" weight="semibold" tone={tone} style={styles.label}>
        {hasNew ? t('viewWaiting', { count: ticket.waiting }) : t('view')}
      </Txt>
      <Amount paisa={ticket.total} size="md" weight="semibold" tone={tone} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(2),
    borderTopWidth: 1,
    paddingHorizontal: space(4),
  },
  label: { flex: 1 },
});
