import { Plus } from 'lucide-react-native';
import { StyleSheet } from 'react-native';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Stack } from '@/components/ui/stack';
import { TENTHS, type BottleCount } from '../../lib/bottle-count';
import { AmountInput } from '../shared/amount-input';

export interface BottleInputProps {
  name: string;
  value: BottleCount;
  onChange: (value: BottleCount) => void;
}

/** Bottles as staff see them: full ones counted, open ones judged by eye in tenths. */
export function BottleInput({ name, value, onChange }: BottleInputProps) {
  const t = useTranslations('stock.count');
  const { full, open } = value;
  const setLevel = (index: number, level: number) =>
    onChange({ full, open: open.map((now, at) => (at === index ? level : now)) });
  return (
    <Stack gap={2} align="flex-end">
      <AmountInput
        label={t('fullOf', { name })}
        unit={t('full')}
        value={full}
        onChange={(next) => onChange({ full: next, open })}
      />
      {open.map((level, index) => (
        <Stack key={index} style={styles.level}>
          <Select
            label={t('openOf', { name, number: index + 1 })}
            value={String(level)}
            options={[
              { value: '0', label: t('noOpen') },
              ...TENTHS.map((tenth) => ({
                value: String(tenth),
                label: t('openLevel', { tenth }),
              })),
            ]}
            onChange={(next) => setLevel(index, Number(next))}
          />
        </Stack>
      ))}
      {open.at(-1) ? (
        <Button
          variant="ghost"
          icon={Plus}
          label={t('anotherOpen')}
          onPress={() => onChange({ full, open: [...open, 0] })}
        />
      ) : null}
    </Stack>
  );
}

const styles = StyleSheet.create({ level: { width: 176 } });
