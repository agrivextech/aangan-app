import { StyleSheet, View } from 'react-native';
import { Input } from '@/components/ui/input';
import { Txt } from '@/components/ui/txt';

export interface AmountInputProps {
  label: string;
  unit: string;
  value: string;
  onChange: (value: string) => void;
}

/** A big box for a thumb, with the unit inside so grams are never typed as kilos. */
export function AmountInput({ label, unit, value, onChange }: AmountInputProps) {
  return (
    <View style={styles.box}>
      <Input
        accessibilityLabel={label}
        inputMode="decimal"
        autoComplete="off"
        isNumeric
        value={value}
        onChangeText={onChange}
        after={<Txt tone="inkMuted">{unit}</Txt>}
      />
    </View>
  );
}

const styles = StyleSheet.create({ box: { width: 132 } });
