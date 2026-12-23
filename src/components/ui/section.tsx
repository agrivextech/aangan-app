import type { ReactNode } from 'react';
import { Stack } from './stack';
import { Txt } from './txt';

export interface SectionProps {
  title: string;
  hint?: string;
  children: ReactNode;
}

/** A heading over a group of rows or tiles. */
export function Section({ title, hint, children }: SectionProps) {
  return (
    <Stack gap={2}>
      <Txt weight="semibold" accessibilityRole="header">
        {title}
      </Txt>
      {children}
      {hint ? (
        <Txt size="sm" tone="inkMuted">
          {hint}
        </Txt>
      ) : null}
    </Stack>
  );
}
