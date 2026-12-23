import type { ReactNode } from 'react';
import { TablesScreen } from '@/features/tables';
import { useGuestRequests } from '../api/use-guest-requests';
import { tableFlags } from '../lib/requests';
import { TableFlags } from './table-flags';

/** The floor, with each table showing what its guests are waiting for. */
export function TablesWithRequests({ actions }: { actions?: ReactNode }) {
  const requests = useGuestRequests();
  return (
    <TablesScreen
      actions={actions}
      flagFor={(tableId) => {
        const kinds = tableFlags(requests, tableId);
        return kinds.length ? <TableFlags kinds={kinds} /> : undefined;
      }}
    />
  );
}
