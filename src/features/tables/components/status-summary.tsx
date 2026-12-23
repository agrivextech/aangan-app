import { useTranslations } from 'use-intl';
import { Dot } from '@/components/ui/dot';
import { Row } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { space } from '@/theme/tokens';
import { countByStatus } from '../lib/floor';
import type { Table } from '../types';
import { TABLE_LOOKS } from './table-status';

const SHOWN = ['FREE', 'OCCUPIED', 'BILLED', 'RESERVED'] as const;

export function StatusSummary({ tables }: { tables: Table[] }) {
  const t = useTranslations('tables.status');
  const counts = countByStatus(tables);
  return (
    <Row gap={4} isWrapped style={{ paddingHorizontal: space(4) }}>
      {SHOWN.map((status) => (
        <Row key={status} gap={1.5}>
          <Dot tone={TABLE_LOOKS[status].dot} />
          <Txt size="sm" tone="inkMuted">
            {t(status)}
          </Txt>
          <Txt size="sm" weight="semibold" isNumeric>
            {counts[status] ?? 0}
          </Txt>
        </Row>
      ))}
    </Row>
  );
}
