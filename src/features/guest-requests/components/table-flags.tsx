import { BellRing, QrCode, ReceiptText, ShoppingBasket } from 'lucide-react-native';
import { StyleSheet } from 'react-native';
import { useTranslations } from 'use-intl';
import { Row } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import type { TableFlag } from '../lib/requests';

const ICONS = { approve: QrCode, added: ShoppingBasket, WAITER: BellRing, BILL: ReceiptText };

/** The tile's top-right corner: what this table's guests are waiting for. */
export function TableFlags({ kinds }: { kinds: TableFlag[] }) {
  const t = useTranslations('guestRequests.flag');
  const colors = useColors();
  const [first] = kinds;
  if (!first) return null;
  const Icon = ICONS[first];
  return (
    <Row gap={1} style={[styles.flag, { backgroundColor: colors.marigold }]}>
      <Icon size={14} color={colors.onMarigold} />
      <Txt size="xs" weight="semibold" tone="onMarigold" numberOfLines={1}>
        {t(first)}
        {kinds.length > 1 ? ` +${kinds.length - 1}` : ''}
      </Txt>
    </Row>
  );
}

const styles = StyleSheet.create({
  flag: {
    flexShrink: 1,
    borderRadius: radius.sm,
    paddingHorizontal: space(1.5),
    paddingVertical: 2,
  },
});
