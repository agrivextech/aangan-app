import type { ReactNode } from 'react';
import { useState } from 'react';
import { RefreshControl } from 'react-native';
import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { Screen } from '@/components/layout/screen';
import { ChipGroup } from '@/components/ui/chip-group';
import { EmptyState } from '@/components/ui/empty-state';
import { Stack } from '@/components/ui/stack';
import { TileGrid } from '@/components/ui/tile-grid';
import { useMe } from '@/features/auth';
import { useOpenOrders } from '@/features/orders';
import { usePullRefresh } from '@/hooks/use-pull-refresh';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { useFloor } from '../api/use-floor';
import { ordersByTable, visibleTables } from '../lib/floor';
import type { Area, Table } from '../types';
import { ReadySheet } from './ready-sheet';
import { StatusSummary } from './status-summary';
import { TableTile } from './table-tile';

export interface TablesScreenProps {
  /** What guests at a table are waiting for, drawn on its tile. */
  flagFor?: (tableId: string) => ReactNode;
  actions?: ReactNode;
}

export function TablesScreen({ flagFor, actions }: TablesScreenProps) {
  const t = useTranslations('tables');
  const { data: me } = useMe();
  const floor = useFloor();
  return (
    <Screen title={t('title')} detail={me?.branch.name} actions={actions}>
      <QueryView query={floor}>
        {(areas) => <Floor areas={areas} refetch={floor.refetch} flagFor={flagFor} />}
      </QueryView>
    </Screen>
  );
}

interface FloorProps extends TablesScreenProps {
  areas: Area[];
  refetch: () => Promise<unknown>;
}

function Floor({ areas, refetch, flagFor }: FloorProps) {
  const t = useTranslations('tables');
  const colors = useColors();
  const { data: orders = [] } = useOpenOrders();
  const [areaId, setAreaId] = useState<string | null>(null);
  const [cleaning, setCleaning] = useState<Table | null>(null);
  const pull = usePullRefresh(refetch);
  const tables = visibleTables(areas, areaId);
  const running = ordersByTable(orders);
  return (
    <>
      <Stack gap={3} style={{ paddingTop: space(3) }}>
        <AreaChips areas={areas} current={areaId} onChange={setAreaId} />
        <StatusSummary tables={tables} />
      </Stack>
      <TileGrid
        items={tables}
        renderTile={(table) => (
          <TableTile
            table={table}
            orders={running.get(table.id) ?? []}
            flag={flagFor?.(table.id)}
            onClean={setCleaning}
          />
        )}
        empty={<EmptyState title={t('emptyTitle')} description={t('emptyDescription')} />}
        refreshControl={
          <RefreshControl
            refreshing={pull.isRefreshing}
            onRefresh={pull.onRefresh}
            colors={[colors.brand]}
          />
        }
      />
      <ReadySheet table={cleaning} onClose={() => setCleaning(null)} />
    </>
  );
}

interface AreaChipsProps {
  areas: Area[];
  current: string | null;
  onChange: (areaId: string | null) => void;
}

/** Only shown when the floor has more than one area. */
function AreaChips({ areas, current, onChange }: AreaChipsProps) {
  const t = useTranslations('tables');
  const active = areas.filter((area) => area.isActive);
  if (active.length < 2) return null;
  const chips = [
    { id: null, label: t('allAreas') },
    ...active.map(({ id, name }) => ({ id, label: name })),
  ];
  return <ChipGroup label={t('areas')} chips={chips} value={current} onChange={onChange} />;
}
