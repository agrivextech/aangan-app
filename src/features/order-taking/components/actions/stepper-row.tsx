import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { Row } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';

export interface StepperRowProps {
  label: string;
  value: number;
  max?: number;
  onChange: (value: number) => void;
}

/** A count with its name on the left. */
export function StepperRow({ label, ...stepper }: StepperRowProps) {
  return (
    <Row justify="space-between">
      <Txt weight="medium">{label}</Txt>
      <QuantityStepper name={label} {...stepper} />
    </Row>
  );
}
