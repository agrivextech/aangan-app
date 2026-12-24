import type { ReactNode } from 'react';
import { measure, space } from '@/theme/tokens';
import { Stack } from './stack';

/** Search, dates and switches above a list, kept from stretching across a tablet. */
export function Controls({ children }: { children: ReactNode }) {
  return (
    <Stack
      gap={3}
      style={{ width: '100%', maxWidth: measure.controls, paddingHorizontal: space(4) }}
    >
      {children}
    </Stack>
  );
}
