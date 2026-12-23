import { Input, type InputProps } from './input';
import { Txt } from './txt';

/** Rupees typed with the currency shown in front. */
export function MoneyInput(props: InputProps) {
  return (
    <Input
      inputMode="decimal"
      autoComplete="off"
      isNumeric
      before={<Txt tone="inkMuted">Rs</Txt>}
      {...props}
    />
  );
}
