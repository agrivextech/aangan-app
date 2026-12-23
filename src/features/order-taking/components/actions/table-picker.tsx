import { Pressable, StyleSheet } from 'react-native';
import { useTranslations } from 'use-intl';
import { Section } from '@/components/ui/section';
import { Skeleton } from '@/components/ui/skeleton';
import { Row } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useFloor, type Table } from '@/features/tables';
import { control, radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';

export interface TablePickerProps {
  /** Tables this order sits at now; they stay pickable. */
  current: string[];
  value: string[];
  onChange: (tableIds: string[]) => void;
}

const isTaken = (table: Table, current: string[]) =>
  !current.includes(table.id) && (table.status === 'OCCUPIED' || table.status === 'BILLED');

/** Every table by area; tap to add or drop. More than one joins them. */
export function TablePicker({ current, value, onChange }: TablePickerProps) {
  const floor = useFloor();
  if (!floor.data) return <Skeleton height={160} />;
  const toggle = (id: string) =>
    onChange(value.includes(id) ? value.filter((t) => t !== id) : [...value, id]);
  return floor.data
    .filter((area) => area.isActive && area.tables.some((table) => table.isActive))
    .map((area) => (
      <Section key={area.id} title={area.name}>
        <Row gap={2} isWrapped>
          {area.tables
            .filter((table) => table.isActive)
            .map((table) => (
              <TableToggle
                key={table.id}
                table={table}
                isPicked={value.includes(table.id)}
                isTaken={isTaken(table, current)}
                onToggle={() => toggle(table.id)}
              />
            ))}
        </Row>
      </Section>
    ));
}

interface TableToggleProps {
  table: Table;
  isPicked: boolean;
  isTaken: boolean;
  onToggle: () => void;
}

function TableToggle({ table, isPicked, isTaken: isOff, onToggle }: TableToggleProps) {
  const t = useTranslations('order.actions');
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={table.name}
      accessibilityState={{ checked: isPicked, disabled: isOff }}
      disabled={isOff}
      onPress={onToggle}
      style={[
        styles.table,
        {
          borderColor: isPicked ? colors.brand : colors.line,
          backgroundColor: isPicked ? colors.brandTint : colors.surface,
        },
        isOff && styles.off,
      ]}
    >
      <Txt size="md" weight="semibold" tone={isPicked ? 'brand' : 'ink'}>
        {table.name}
      </Txt>
      {isOff ? (
        <Txt size="xs" tone="inkMuted">
          {t('tableTaken')}
        </Txt>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  table: {
    minWidth: 78,
    height: control.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: space(3),
  },
  off: { opacity: 0.5 },
});
