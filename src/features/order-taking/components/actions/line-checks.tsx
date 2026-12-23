import { CheckRow } from '@/components/ui/check-row';
import { Section } from '@/components/ui/section';
import type { OrderLine } from '@/features/orders';
import { useLocalName } from '@/i18n/use-local-name';

export interface LineChecksProps {
  label: string;
  hint?: string;
  lines: OrderLine[];
  value: string[];
  onChange: (ids: string[]) => void;
}

/** Tick some of an order's dishes. */
export function LineChecks({ label, hint, lines, value, onChange }: LineChecksProps) {
  const localName = useLocalName();
  const toggle = (id: string) =>
    onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
  return (
    <Section title={label} hint={hint}>
      {lines.map((line) => (
        <CheckRow
          key={line.id}
          label={`${line.quantity}x ${localName(line)}`}
          isChecked={value.includes(line.id)}
          onChange={() => toggle(line.id)}
        />
      ))}
    </Section>
  );
}
