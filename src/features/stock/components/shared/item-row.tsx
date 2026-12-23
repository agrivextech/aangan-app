import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';

export interface ItemRowProps {
  name: string;
  detail?: string;
  /** Where the amount goes. */
  children: ReactNode;
}

/** One stock item with its amount at the right hand. */
export function ItemRow({ name, detail, children }: ItemRowProps) {
  const colors = useColors();
  return (
    <Row gap={3} style={[styles.row, { borderColor: colors.line }]}>
      <Stack isGrowing>
        <Txt size="md" weight="medium">
          {name}
        </Txt>
        {detail ? (
          <Txt size="sm" tone="inkMuted">
            {detail}
          </Txt>
        ) : null}
      </Stack>
      {children}
    </Row>
  );
}

const styles = StyleSheet.create({
  row: { borderBottomWidth: 1, paddingVertical: space(2.5) },
});
