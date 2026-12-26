import type { ReactNode } from 'react';
import { useCan } from '../hooks/use-can';

export interface IfCanProps {
  right: string;
  children: ReactNode;
}

/** Leaves out what this person's role does not let them do. */
export function IfCan({ right, children }: IfCanProps) {
  return useCan()(right) ? children : null;
}
