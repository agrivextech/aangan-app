import { StyleSheet } from 'react-native';
import { formatMoney } from '@/lib/format/money';
import { Txt, type TxtProps } from './txt';

export interface AmountProps extends Omit<TxtProps, 'children'> {
  paisa: number;
  /** Leaves out the paisa, for big totals on small tiles. */
  isWhole?: boolean;
}

/** Money, always from integer paisa, and never cut short to fit. */
export function Amount({ paisa, isWhole, tone, style, ...rest }: AmountProps) {
  return (
    <Txt
      isNumeric
      numberOfLines={1}
      tone={tone ?? (paisa < 0 ? 'danger' : 'ink')}
      style={[styles.amount, style]}
      {...rest}
    >
      {formatMoney(paisa, { whole: isWhole })}
    </Txt>
  );
}

const styles = StyleSheet.create({ amount: { flexShrink: 0 } });
