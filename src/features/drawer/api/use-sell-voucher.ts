import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import type { components } from '@/lib/api/schema';
import { drawerKeys } from './keys';

type Method = components['schemas']['PaymentMethodDto'];

const STALE_MS = 5 * 60_000;
/** A voucher is bought with money, never with credit or another voucher. */
const NOT_FOR_VOUCHERS: Method['type'][] = ['CUSTOMER_CREDIT', 'GIFT_VOUCHER'];

export const canBuyVoucher = (method: Method) =>
  method.enabled && method.isActive && !NOT_FOR_VOUCHERS.includes(method.type);

export function useVoucherMethods(isEnabled: boolean) {
  return useQuery({
    queryKey: drawerKeys.voucherMethods(),
    queryFn: async () => unwrap(await api.GET('/v1/payment-methods')),
    select: (methods) => methods.filter(canBuyVoucher).sort((a, b) => a.sortOrder - b.sortOrder),
    staleTime: STALE_MS,
    enabled: isEnabled,
  });
}

/** Cash taken for a voucher lands in the drawer, so the drawer refreshes. */
export function useSellVoucher() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (body: components['schemas']['SellVoucherDto']) =>
      unwrap(await api.POST('/v1/gift-vouchers', { body })),
    onSuccess: () => client.invalidateQueries({ queryKey: drawerKeys.current() }),
  });
}
