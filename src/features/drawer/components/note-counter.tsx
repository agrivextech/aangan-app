import { StyleSheet, View } from 'react-native';
import { useFormatter, useTranslations } from 'use-intl';
import { Amount } from '@/components/ui/amount';
import { Input } from '@/components/ui/input';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { DENOMINATIONS, type NoteCounts, piecesOf, totalOf } from '../lib/denominations';

export interface NoteCounterProps {
  counts: NoteCounts;
  onChange: (counts: NoteCounts) => void;
}

/** Count each note and coin; the drawer total adds itself up, so nobody sums on paper. */
export function NoteCounter({ counts, onChange }: NoteCounterProps) {
  const t = useTranslations('drawer.close');
  const format = useFormatter();
  return (
    <Stack gap={2}>
      {DENOMINATIONS.map((note) => (
        <Row key={note} gap={3}>
          <Txt weight="medium" isNumeric style={styles.note}>
            {t('denomination', { note: format.number(note) })}
          </Txt>
          <View style={styles.pieces}>
            <Input
              accessibilityLabel={t('piecesOf', { note: format.number(note) })}
              inputMode="numeric"
              isNumeric
              placeholder="0"
              maxLength={5}
              value={counts[note] ?? ''}
              onChangeText={(text) => onChange({ ...counts, [note]: text })}
            />
          </View>
          <Amount
            paisa={piecesOf(counts[note]) * note * 100}
            tone="inkMuted"
            align="right"
            style={styles.sum}
          />
        </Row>
      ))}
      <Row justify="space-between" style={styles.total}>
        <Txt size="md" weight="semibold">
          {t('total')}
        </Txt>
        <Amount paisa={totalOf(counts)} size="xl" weight="semibold" />
      </Row>
    </Stack>
  );
}

const styles = StyleSheet.create({
  note: { width: 72 },
  pieces: { width: 96 },
  sum: { flex: 1 },
  total: { paddingTop: 8 },
});
