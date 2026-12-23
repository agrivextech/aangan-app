import { Minus, Plus } from 'lucide-react-native';
import { useTranslations } from 'use-intl';
import { IconButton } from './icon-button';
import { Row } from './stack';
import { Txt } from './txt';

export interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  /** Below this the minus button is off; the cart passes 0 so minus can remove a line. */
  min?: number;
  max?: number;
  /** What is counted, for screen readers. */
  name: string;
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 999,
  name,
}: QuantityStepperProps) {
  const t = useTranslations('app');
  return (
    <Row gap={1}>
      <IconButton
        icon={Minus}
        label={t('less', { name })}
        hasBorder
        tone="ink"
        isDisabled={value <= min}
        onPress={() => onChange(value - 1)}
      />
      <Txt size="md" weight="semibold" isNumeric align="center" style={{ minWidth: 36 }}>
        {value}
      </Txt>
      <IconButton
        icon={Plus}
        label={t('more', { name })}
        hasBorder
        tone="ink"
        isDisabled={value >= max}
        onPress={() => onChange(value + 1)}
      />
    </Row>
  );
}
