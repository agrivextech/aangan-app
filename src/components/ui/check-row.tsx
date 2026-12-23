import { Check } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { control, radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { Stack } from './stack';
import { Txt } from './txt';

export interface CheckRowProps {
  label: string;
  detail?: string;
  isChecked: boolean;
  onChange: (isChecked: boolean) => void;
  /** One choice in a group shows a round box. */
  isRadio?: boolean;
  isDisabled?: boolean;
  trailing?: ReactNode;
}

/** A whole row that ticks, so there is no small box to aim for. */
export function CheckRow(props: CheckRowProps) {
  const { label, detail, isChecked, onChange, isRadio, isDisabled, trailing } = props;
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole={isRadio ? 'radio' : 'checkbox'}
      accessibilityLabel={label}
      accessibilityState={{ checked: isChecked, disabled: !!isDisabled }}
      disabled={isDisabled}
      onPress={() => onChange(!isChecked)}
      style={[
        styles.row,
        {
          borderColor: isChecked ? colors.brand : colors.line,
          backgroundColor: isChecked ? colors.brandTint : colors.surface,
        },
        isDisabled && styles.off,
      ]}
    >
      <Tick isOn={isChecked} isRound={isRadio} />
      <Stack isGrowing>
        <Txt weight="medium">{label}</Txt>
        {detail ? (
          <Txt size="sm" tone="inkMuted">
            {detail}
          </Txt>
        ) : null}
      </Stack>
      {trailing}
    </Pressable>
  );
}

function Tick({ isOn, isRound }: { isOn: boolean; isRound?: boolean }) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.box,
        { borderRadius: isRound ? 11 : radius.sm },
        { borderColor: isOn ? colors.brand : colors.lineStrong },
        isOn && { backgroundColor: colors.brand },
      ]}
    >
      {isOn ? <Check size={16} color={colors.onBrand} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
    minHeight: control.lg,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: space(3),
    paddingVertical: space(2),
  },
  box: { width: 22, height: 22, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  off: { opacity: 0.45 },
});
