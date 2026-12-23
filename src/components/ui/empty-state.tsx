import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { useColors } from '@/theme/use-colors';
import { Stack } from './stack';
import { Txt } from './txt';

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  action?: ReactNode;
}

/** Nothing here yet, and what to do about it. */
export function EmptyState({ title, description, icon: Icon, action }: EmptyStateProps) {
  const colors = useColors();
  return (
    <Stack gap={3} pad={6} align="flex-start">
      {Icon ? <Icon size={28} color={colors.inkFaint} /> : null}
      <Stack gap={1}>
        <Txt size="md" weight="semibold">
          {title}
        </Txt>
        {description ? <Txt tone="inkMuted">{description}</Txt> : null}
      </Stack>
      {action}
    </Stack>
  );
}
