import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Row, Stack } from '@/components/ui/stack';
import { TextField } from '@/components/ui/text-field';
import type { NotePreset } from '@/features/menu';
import { useLocalName } from '@/i18n/use-local-name';

export interface NoteFieldProps {
  value: string;
  onChange: (note: string) => void;
  presets: NotePreset[];
}

/** Presets add to what is typed, so "Less spicy, No onion" takes two taps. */
export function NoteField({ value, onChange, presets }: NoteFieldProps) {
  const t = useTranslations('order.item');
  const localText = useLocalName();
  const add = (text: string) => onChange(value.trim() ? `${value.trim()}, ${text}` : text);
  return (
    <Stack gap={2}>
      <TextField
        label={t('note')}
        placeholder={t('notePlaceholder')}
        value={value}
        onChange={onChange}
      />
      <Row gap={2} isWrapped>
        {presets.map((preset) => {
          const text = localText({ name: preset.text, nameNe: preset.textNe });
          return (
            <Button
              key={preset.id}
              size="sm"
              variant="secondary"
              label={text}
              onPress={() => add(text)}
            />
          );
        })}
      </Row>
    </Stack>
  );
}
