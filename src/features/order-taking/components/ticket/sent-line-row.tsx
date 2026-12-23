import { EllipsisVertical } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';
import { useTranslations } from 'use-intl';
import { Amount } from '@/components/ui/amount';
import { Badge } from '@/components/ui/badge';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import type { OrderLine } from '@/features/orders';
import { useLocalName } from '@/i18n/use-local-name';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { LINE_TONES } from '../../lib/line-status';
import { LineText } from './line-text';

export interface SentLineRowProps {
  line: OrderLine;
  /** Missing when nothing can be done to this line. */
  onPress?: () => void;
}

export function SentLineRow({ line, onPress }: SentLineRowProps) {
  const t = useTranslations('order.ticket');
  const ta = useTranslations('order.lineActions');
  const localName = useLocalName();
  const colors = useColors();
  const isCancelled = line.status === 'CANCELLED';
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityHint={onPress ? ta('menu', { name: localName(line) }) : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { borderColor: colors.line, backgroundColor: pressed ? colors.sunken : undefined },
      ]}
    >
      <Txt weight="medium" isNumeric style={styles.count}>{`${line.quantity}x`}</Txt>
      <LineText
        name={localName(line)}
        addons={line.addons}
        parts={line.parts}
        note={line.note}
        isStruck={isCancelled}
      />
      <Stack align="flex-end" gap={1}>
        {line.isComplimentary ? (
          <Txt tone="success">{t('complimentary')}</Txt>
        ) : (
          <Amount paisa={line.lineTotal} tone={isCancelled ? 'inkMuted' : 'ink'} />
        )}
        <LineBadges line={line} />
      </Stack>
      <Row style={styles.more}>
        {onPress ? <EllipsisVertical size={18} color={colors.inkFaint} /> : null}
      </Row>
    </Pressable>
  );
}

function LineBadges({ line }: { line: OrderLine }) {
  const t = useTranslations('order.ticket');
  const status =
    line.status === 'HELD' ? t('heldCourse', { course: line.course }) : t(`status.${line.status}`);
  return (
    <Row gap={1}>
      {line.isFromGuest ? <Badge label={t('fromGuest')} /> : null}
      <Badge tone={LINE_TONES[line.status]} label={status} />
    </Row>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space(2),
    borderBottomWidth: 1,
    paddingLeft: space(4),
    paddingRight: space(1),
    paddingVertical: space(3),
  },
  count: { minWidth: 26 },
  more: { width: 22, justifyContent: 'center', paddingTop: 2 },
});
