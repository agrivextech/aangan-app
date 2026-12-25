import {
  Banknote,
  BedDouble,
  CalendarCheck,
  CreditCard,
  Gift,
  Landmark,
  type LucideIcon,
  QrCode,
  UserRound,
  Wallet,
} from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';
import { useTranslations } from 'use-intl';
import { Row } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { control, radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import type { PaymentEntry } from '../../hooks/use-payment-entry';
import type { MethodType, PaymentMethod } from '../../types';

const ICONS: Record<MethodType, LucideIcon> = {
  CASH: Banknote,
  CARD: CreditCard,
  BANK: Landmark,
  FONEPAY: QrCode,
  ESEWA: Wallet,
  KHALTI: Wallet,
  CUSTOMER_CREDIT: UserRound,
  GIFT_VOUCHER: Gift,
  DEPOSIT: CalendarCheck,
  ROOM: BedDouble,
  OTHER: Wallet,
};

export interface MethodGridProps {
  entry: PaymentEntry;
  methods: PaymentMethod[];
}

export function MethodGrid({ entry, methods }: MethodGridProps) {
  const t = useTranslations('billing.pay');
  return (
    <Row gap={2} isWrapped accessibilityRole="radiogroup" accessibilityLabel={t('method')}>
      {methods.map((method) => (
        <MethodButton key={method.id} method={method} entry={entry} />
      ))}
    </Row>
  );
}

function MethodButton({ method, entry }: { method: PaymentMethod; entry: PaymentEntry }) {
  const colors = useColors();
  const Icon = ICONS[method.type];
  const isChecked = entry.method?.id === method.id;
  const isDisabled = !entry.isUsable(method);
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: isChecked, disabled: isDisabled }}
      disabled={isDisabled}
      onPress={() => entry.pick(method.id)}
      style={({ pressed }) => [
        styles.method,
        { backgroundColor: pressed ? colors.sunken : colors.surface, borderColor: colors.line },
        isChecked && { backgroundColor: colors.brandTint, borderColor: colors.brand },
        isDisabled && styles.off,
      ]}
    >
      <Icon size={20} color={isChecked ? colors.brand : colors.inkMuted} />
      <Txt weight="medium" numberOfLines={1} style={styles.name}>
        {method.name}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  method: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(2),
    flexGrow: 1,
    flexBasis: '45%',
    minHeight: control.lg,
    borderWidth: 1.5,
    borderRadius: radius.sm,
    paddingHorizontal: space(3),
  },
  name: { flex: 1 },
  off: { opacity: 0.45 },
});
