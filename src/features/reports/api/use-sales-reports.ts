import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { kathmanduToday } from '@/lib/format/kathmandu-time';
import type { ReportRange } from '../lib/range';
import { reportKeys } from './keys';

const LIVE_MS = 60_000;

/** Bills keep coming in on a range that reaches today, so it loads again by itself. */
const liveUntil = ({ to }: ReportRange) => (to >= kathmanduToday() ? LIVE_MS : false);

/** Totals and a row per day for the range. */
export function useSalesReport(range: ReportRange) {
  return useQuery({
    queryKey: reportKeys.report('sales', range),
    refetchInterval: liveUntil(range),
    queryFn: async () => unwrap(await api.GET('/v1/reports/sales', { params: { query: range } })),
  });
}

/** Sales per dish, best sellers first. */
export function useItemsReport(range: ReportRange) {
  return useQuery({
    queryKey: reportKeys.report('items', range),
    queryFn: async () => unwrap(await api.GET('/v1/reports/items', { params: { query: range } })),
  });
}

/** Sales per menu category. */
export function useCategoriesReport(range: ReportRange) {
  return useQuery({
    queryKey: reportKeys.report('categories', range),
    queryFn: async () =>
      unwrap(await api.GET('/v1/reports/categories', { params: { query: range } })),
  });
}

/** Bills and sales by hour of the day. */
export function useHourlyReport(range: ReportRange) {
  return useQuery({
    queryKey: reportKeys.report('hourly', range),
    refetchInterval: liveUntil(range),
    queryFn: async () => unwrap(await api.GET('/v1/reports/hourly', { params: { query: range } })),
  });
}

/** Money taken per payment method. */
export function usePaymentsReport(range: ReportRange) {
  return useQuery({
    queryKey: reportKeys.report('payments', range),
    refetchInterval: liveUntil(range),
    queryFn: async () =>
      unwrap(await api.GET('/v1/reports/payments', { params: { query: range } })),
  });
}

/** Discounts by source, reason and who gave them. */
export function useDiscountsReport(range: ReportRange) {
  return useQuery({
    queryKey: reportKeys.report('discounts', range),
    queryFn: async () =>
      unwrap(await api.GET('/v1/reports/discounts', { params: { query: range } })),
  });
}

/** Bills, service, discounts and voids per person. */
export function useStaffReport(range: ReportRange) {
  return useQuery({
    queryKey: reportKeys.report('staff', range),
    queryFn: async () => unwrap(await api.GET('/v1/reports/staff', { params: { query: range } })),
  });
}
