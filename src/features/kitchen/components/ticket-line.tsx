import { Check, Flame } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Badge } from '@/components/ui/badge';
import { Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useLocalName } from '@/i18n/use-local-name';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { nextLineStatus } from '../lib/ticket';
import type { KitchenLineStatus, KotLine } from '../types';

export interface TicketLineProps {
  line: KotLine;
  isBusy: boolean;
  /** Missing for someone who may only look. */
  onStep?: (status: KitchenLineStatus) => void;
}

/** The whole row is the button: a cook taps with a knuckle, not a fingertip. */
export function TicketLine({ line, isBusy, onStep }: TicketLineProps) {
  const t = useTranslations('kitchen.line');
  const localName = useLocalName();
  const colors = useColors();
  const next = onStep ? nextLineStatus(line.status) : null;
  const isGone = line.status === 'CANCELLED' || line.status === 'SERVED';
  const tone = isGone || line.status === 'READY' ? 'inkMuted' : 'ink';
  return (
    <Pressable
      accessibilityRole={next ? 'button' : undefined}
      accessibilityLabel={`${line.quantity} ${localName(line)}`}
      accessibilityHint={next ? t(`step.${next}`) : undefined}
      disabled={!next || isBusy}
      onPress={() => next && onStep?.(next)}
      style={({ pressed }) => [
        styles.row,
        { borderColor: colors.line },
        pressed && { backgroundColor: colors.sunken },
        isBusy && styles.busy,
      ]}
    >
      <Txt size="lg" weight="semibold" tone={tone} isNumeric style={styles.count}>
        {`${line.quantity}×`}
      </Txt>
      <Stack isGrowing>
        <Txt size="lg" weight="medium" tone={tone} isStruck={isGone}>
          {localName(line)}
        </Txt>
        <LineExtras line={line} />
      </Stack>
      <StatusMark status={line.status} />
    </Pressable>
  );
}

/** What the cook has to know besides the dish: its combo, the add-ons and the note. */
function LineExtras({ line }: { line: KotLine }) {
  const t = useTranslations('kitchen.line');
  return (
    <>
      {line.combo ? <Txt tone="inkMuted">{t('combo', { combo: line.combo })}</Txt> : null}
      {line.addons.map((addon) => (
        <Txt key={addon}>{t('addon', { addon })}</Txt>
      ))}
      {line.note ? (
        <Txt weight="medium" tone="danger">
          {line.note}
        </Txt>
      ) : null}
    </>
  );
}

function StatusMark({ status }: { status: KotLine['status'] }) {
  const t = useTranslations('kitchen.line.status');
  const colors = useColors();
  if (status === 'CANCELLED') return <Badge tone="danger" label={t('CANCELLED')} />;
  if (status === 'PREPARING') {
    return (
      <View
        accessibilityLabel={t('PREPARING')}
        style={[styles.mark, { backgroundColor: colors.marigold, borderColor: colors.marigold }]}
      >
        <Flame size={20} color={colors.onMarigold} />
      </View>
    );
  }
  if (status === 'READY') {
    return (
      <View
        accessibilityLabel={t('READY')}
        style={[styles.mark, { backgroundColor: colors.success, borderColor: colors.success }]}
      >
        <Check size={22} strokeWidth={3} color={colors.surface} />
      </View>
    );
  }
  if (status === 'SERVED') return <Badge label={t('SERVED')} />;
  return (
    <View
      accessibilityLabel={t('SENT')}
      style={[styles.mark, { borderColor: colors.lineStrong }]}
    />
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space(2),
    borderTopWidth: 1,
    paddingHorizontal: space(3.5),
    paddingVertical: space(3),
  },
  busy: { opacity: 0.5 },
  count: { minWidth: 34 },
  mark: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderRadius: radius.sm,
  },
});
