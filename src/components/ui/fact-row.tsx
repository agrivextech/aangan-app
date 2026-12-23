import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { Row, Stack } from './stack';
import { Txt } from './txt';

export interface FactRowProps {
  label: string;
  /** Smaller lines under the label. */
  details?: (string | null | undefined)[];
  isStrong?: boolean;
  children: ReactNode;
}

/** A name on the left and its value on the right. */
export function FactRow({ label, details = [], isStrong, children }: FactRowProps) {
  return (
    <Row gap={3} align="flex-start" justify="space-between">
      <Stack style={styles.label}>
        <Txt tone={isStrong ? 'ink' : 'inkMuted'} weight={isStrong ? 'semibold' : 'regular'}>
          {label}
        </Txt>
        {details.map((detail) =>
          detail ? (
            <Txt key={detail} size="sm" tone="inkMuted">
              {detail}
            </Txt>
          ) : null,
        )}
      </Stack>
      {typeof children === 'string' ? (
        <Txt style={styles.value} align="right">
          {children}
        </Txt>
      ) : (
        children
      )}
    </Row>
  );
}

const styles = StyleSheet.create({
  label: { flexShrink: 1 },
  value: { flexShrink: 1 },
});
