import { BellRing, CircleAlert, CircleCheck } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { Row } from './stack';
import { useToasts, type Toast } from './toast-store';
import { Txt } from './txt';

const TITLE_BAR = 58;
const LOOKS = {
  success: { icon: CircleCheck, color: 'success' },
  danger: { icon: CircleAlert, color: 'danger' },
  alert: { icon: BellRing, color: 'marigold' },
} as const;

/** Short messages under the title bar, clear of the buttons and the keyboard. */
export function Toasts() {
  const toasts = useToasts((state) => state.toasts);
  const { top } = useSafeAreaInsets();
  return (
    <View pointerEvents="none" style={[styles.place, { top: top + TITLE_BAR + space(2) }]}>
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} />
      ))}
    </View>
  );
}

function ToastCard({ toast }: { toast: Toast }) {
  const colors = useColors();
  const { icon: Icon, color } = LOOKS[toast.tone];
  return (
    <Row
      gap={2}
      accessibilityLiveRegion="assertive"
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.lineStrong,
          borderLeftColor: colors[color],
        },
      ]}
    >
      <Icon size={18} color={colors[color]} />
      <Txt weight="medium" style={styles.text}>
        {toast.message}
      </Txt>
    </Row>
  );
}

const styles = StyleSheet.create({
  place: { position: 'absolute', left: space(4), right: space(4), alignItems: 'center' },
  card: {
    maxWidth: 480,
    borderWidth: 1,
    borderLeftWidth: 4,
    borderRadius: radius.md,
    paddingHorizontal: space(3),
    paddingVertical: space(3),
    elevation: 4,
  },
  text: { flexShrink: 1 },
});
