import { useMemo } from 'react';
import { useCan } from '@/features/auth';
import { useIsHotel } from '@/features/hotel';
import { useQrMethods } from '@/features/qr-payments';
import type { NavItem } from './nav-items';

/** The sections this role can open here; empty until the signed-in person is known. */
export function useNavItems(items: NavItem[]): NavItem[] {
  const can = useCan();
  const hasQr = !!useQrMethods(can('payment.take')).data?.length;
  const isHotel = useIsHotel();
  return useMemo(
    () =>
      items.filter(
        ({ permission, needsQr, needsHotel }) =>
          (!permission || can(permission)) && (!needsQr || hasQr) && (!needsHotel || isHotel),
      ),
    [items, can, hasQr, isHotel],
  );
}
