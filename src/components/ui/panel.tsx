import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { Row, Stack } from './stack';
import { Txt } from './txt';

/** The only card: one border, no shadow. */
export function Panel({ style, ...rest }: ViewProps) {
  const colors = useColors();
  return (
    <View
      {...rest}
      style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.line }, style]}
    />
  );
}

export interface PanelHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function PanelHeader({ title, description, action }: PanelHeaderProps) {
  const colors = useColors();
  return (
    <Row gap={3} style={[styles.header, { borderColor: colors.line }]}>
      <Stack isGrowing>
        <Txt size="md" weight="semibold">
          {title}
        </Txt>
        {description ? (
          <Txt size="sm" tone="inkMuted">
            {description}
          </Txt>
        ) : null}
      </Stack>
      {action}
    </Row>
  );
}

const styles = StyleSheet.create({
  panel: { borderWidth: 1, borderRadius: radius.md, overflow: 'hidden' },
  header: { paddingHorizontal: space(4), paddingVertical: space(3), borderBottomWidth: 1 },
});
