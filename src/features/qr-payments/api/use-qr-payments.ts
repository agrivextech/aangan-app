import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePart } from '@/features/auth';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import type { QrPayment, QrStatus, StartQrInput } from '../types';
import { qrKeys } from './keys';

const METHODS_STALE_MS = 5 * 60_000;
/** Live updates come over the socket; this covers one that got lost. */
const OPEN_REFRESH_MS = 3_000;
const PAGE_SIZE = 50;

const byId = (id: string) => ({ params: { path: { id } } });

/** Payment methods this branch collects with an automatic QR. */
export function useQrMethods(isAllowed = true) {
  const part = usePart('QR_PAYMENTS');
  return part.only(
    useQuery({
      enabled: part.isOn && isAllowed,
      queryKey: qrKeys.methods(),
      queryFn: async () => unwrap(await api.GET('/v1/qr-payments/methods')),
      staleTime: METHODS_STALE_MS,
    }),
  );
}

/** Asks for a QR once per client id; the API answers a repeat with the same QR. */
export function useStartedQr(input: StartQrInput) {
  return useQuery({
    queryKey: qrKeys.start(input.clientId),
    queryFn: async () => unwrap(await api.POST('/v1/qr-payments', { body: input })),
    staleTime: Infinity,
    retry: false,
  });
}

export function useQrPayment(started: QrPayment | undefined) {
  return useQuery({
    queryKey: qrKeys.one(started?.id),
    queryFn: async () => unwrap(await api.GET('/v1/qr-payments/{id}', byId(started!.id))),
    enabled: !!started,
    refetchInterval: ({ state }) =>
      !state.data || state.data.status === 'INITIATED' ? OPEN_REFRESH_MS : false,
  });
}

function useSaveQr() {
  const queryClient = useQueryClient();
  return (qr: QrPayment) => {
    queryClient.setQueryData(qrKeys.one(qr.id), qr);
    return queryClient.invalidateQueries({ queryKey: qrKeys.all() });
  };
}

/** Asks Fonepay now instead of waiting for it to say. */
export function useCheckQr() {
  const onSuccess = useSaveQr();
  return useMutation({
    mutationFn: async (id: string) =>
      unwrap(await api.POST('/v1/qr-payments/{id}/check', byId(id))),
    onSuccess,
  });
}

/** Comes back as SUCCESS when the guest had paid after all. */
export function useCancelQr() {
  const onSuccess = useSaveQr();
  return useMutation({
    mutationFn: async (id: string) =>
      unwrap(await api.POST('/v1/qr-payments/{id}/cancel', byId(id))),
    onSuccess,
  });
}

export function useQrPaymentsToday(status: QrStatus | null) {
  return useInfiniteQuery({
    queryKey: qrKeys.today(status),
    queryFn: async ({ pageParam }) =>
      unwrap(
        await api.GET('/v1/qr-payments', {
          params: {
            query: {
              page: pageParam,
              limit: PAGE_SIZE,
              status: status ?? undefined,
              // What still needs a look may be from an earlier day.
              today: status === 'NEEDS_REVIEW' ? undefined : true,
            },
          },
        }),
      ),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) =>
      meta.page * meta.limit < meta.total ? meta.page + 1 : undefined,
  });
}

export function useQrStatsToday() {
  return useQuery({
    queryKey: qrKeys.stats(),
    queryFn: async () =>
      unwrap(await api.GET('/v1/stats/qr-payments', { params: { query: { today: true } } })),
  });
}
