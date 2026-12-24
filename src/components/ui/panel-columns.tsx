import { Children, type ReactNode } from 'react';
import { useContentWidth } from '@/hooks/use-content-width';
import { dealInto } from '@/lib/utils/columns';
import { Row, Stack } from './stack';

const TWO_COLUMNS = 760;

/** Panels under each other on a phone, in two columns on a tablet. */
export function PanelColumns({ children }: { children: ReactNode }) {
  const isWide = useContentWidth() >= TWO_COLUMNS;
  const panels = Children.toArray(children);
  if (!isWide || panels.length < 2) return <Stack gap={4}>{panels}</Stack>;
  return (
    <Row gap={4} align="flex-start">
      {dealInto(panels, 2).map((column, index) => (
        <Stack key={index} isGrowing gap={4}>
          {column}
        </Stack>
      ))}
    </Row>
  );
}
