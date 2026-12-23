import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { livePoll } from '@/lib/realtime/connection';
import { kitchenKeys } from './keys';

/** Tight without the socket: a ticket waiting 15 seconds unseen is a cold dish. */
const LINE_REFRESH_MS = 5_000;
const DONE_REFRESH_MS = 20_000;
const STATIONS_STALE_MS = 10 * 60_000;

interface TicketsOptions {
  status: 'OPEN' | 'DONE';
  stationId: string | null;
  refreshMs: number;
  isEnabled?: boolean;
}

function useTickets({ status, stationId, refreshMs, isEnabled = true }: TicketsOptions) {
  return useQuery({
    queryKey: kitchenKeys.tickets(status, stationId),
    queryFn: async () =>
      unwrap(
        await api.GET('/v1/kitchen/tickets', {
          params: { query: { status, ...(stationId && { stationId }) } },
        }),
      ),
    refetchInterval: livePoll(refreshMs),
    enabled: isEnabled,
  });
}

/** Oldest first, so the ticket that has waited longest sits top left. */
export function useOpenTickets(stationId: string | null) {
  return useTickets({ status: 'OPEN', stationId, refreshMs: LINE_REFRESH_MS });
}

/** Today's bumped tickets, latest first; fetched only while the tab is open. */
export function useDoneTickets(stationId: string | null, isEnabled: boolean) {
  return useTickets({ status: 'DONE', stationId, refreshMs: DONE_REFRESH_MS, isEnabled });
}

export function useStations() {
  return useQuery({
    queryKey: kitchenKeys.stations(),
    queryFn: async () => unwrap(await api.GET('/v1/kitchen-stations')),
    select: (stations) => stations.filter((station) => station.isActive),
    staleTime: STATIONS_STALE_MS,
  });
}
