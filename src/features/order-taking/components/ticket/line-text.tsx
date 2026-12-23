import { MessageSquareText } from 'lucide-react-native';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useLocalName } from '@/i18n/use-local-name';
import { useColors } from '@/theme/use-colors';

export interface LineTextProps {
  name: string;
  addons: { name: string; quantity: number }[];
  /** Dishes inside a combo. */
  parts?: { name: string; nameNe?: string | null; quantity: number }[];
  note?: string | null;
  isStruck?: boolean;
}

/** The dish, what was added to it and the kitchen note, as the kitchen ticket shows them. */
export function LineText({ name, addons, parts = [], note, isStruck }: LineTextProps) {
  const localName = useLocalName();
  const colors = useColors();
  return (
    <Stack isGrowing>
      <Txt weight="medium" isStruck={isStruck} tone={isStruck ? 'inkMuted' : 'ink'}>
        {name}
      </Txt>
      {parts.map((part) => (
        <Txt key={part.name} size="sm" tone="inkMuted">
          {`${part.quantity}x ${localName(part)}`}
        </Txt>
      ))}
      {addons.length ? (
        <Txt size="sm" tone="inkMuted">
          {addons.map((a) => (a.quantity > 1 ? `${a.name} x${a.quantity}` : a.name)).join(', ')}
        </Txt>
      ) : null}
      {note ? (
        <Row gap={1} align="flex-start">
          <MessageSquareText size={14} color={colors.warning} style={{ marginTop: 2 }} />
          <Txt size="sm" tone="warning" style={{ flex: 1 }}>
            {note}
          </Txt>
        </Row>
      ) : null}
    </Stack>
  );
}
