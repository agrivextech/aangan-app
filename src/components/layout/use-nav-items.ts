import { useMemo } from 'react';
import { useCan, useIsOnlyHotel } from '@/features/auth';
import { useQrMethods } from '@/features/qr-payments';
import { MORE_ITEMS, type NavItem, TAB_ITEMS } from './nav-items';

type Place = 'tabs' | 'more';
const ITEMS: Record<Place, NavItem[]> = { tabs: TAB_ITEMS, more: MORE_ITEMS };

/** The sections this role can open here; empty until the signed-in person is known. */
export function useNavItems(place: Place): NavItem[] {
  const can = useCan();
  const hasQr = !!useQrMethods(can('payment.take')).data?.length;
  const isOnlyHotel = useIsOnlyHotel();
  return useMemo(
    () =>
      ITEMS[place].filter(
        ({ permission, needsQr, isHotelTab }) =>
          can(permission) &&
          (!needsQr || hasQr) &&
          (!isHotelTab || isOnlyHotel === (place === 'tabs')),
      ),
    [place, can, hasQr, isOnlyHotel],
  );
}
