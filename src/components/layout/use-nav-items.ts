import { useMemo } from 'react';
import { useCan } from '@/features/auth';
import { useQrMethods } from '@/features/qr-payments';
import type { NavItem } from './nav-items';

/** The sections this role can open here; empty until the signed-in person is known. */
export function useNavItems(items: NavItem[]): NavItem[] {
  const can = useCan();
  const hasQr = !!useQrMethods(can('payment.take')).data?.length;
  return useMemo(
    () =>
      items.filter(
        ({ permission, needsQr }) => (!permission || can(permission)) && (!needsQr || hasQr),
      ),
    [items, can, hasQr],
  );
}
