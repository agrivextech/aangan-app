import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';

export interface BannerProps {
  icon: LucideIcon;
  text: string;
  tone?: 'warning' | 'danger' | 'brand';
  action?: ReactNode;
}

/** One line across the whole screen, for what affects everything on it. */
export function Banner({ icon: Icon, text, tone = 'warning', action }: BannerProps) {
  const colors = useColors();
  const backgroundColor = colors[`${tone}Tint`];
  return (
    <Row
      gap={2}
      accessibilityLiveRegion="polite"
      style={{ backgroundColor, paddingHorizontal: space(4), paddingVertical: space(2) }}
    >
      <Icon size={18} color={colors[tone]} />
      <Stack isGrowing>
        <Txt size="sm">{text.trim()}</Txt>
      </Stack>
      {action}
    </Row>
  );
}
