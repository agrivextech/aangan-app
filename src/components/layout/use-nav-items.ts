import { useMemo } from 'react';
import { useCan, useHasPart, useIsOnlyHotel } from '@/features/auth';
import { useQrMethods } from '@/features/qr-payments';
import { MORE_ITEMS, type NavItem, TAB_ITEMS } from './nav-items';

type Place = 'tabs' | 'more';
const ITEMS: Record<Place, NavItem[]> = { tabs: TAB_ITEMS, more: MORE_ITEMS };

/** The sections this role can open here; empty until the signed-in person is known. */
export function useNavItems(place: Place): NavItem[] {
  const can = useCan();
  const hasPart = useHasPart();
  const hasQr = !!useQrMethods(can('payment.view')).data?.length;
  const isOnlyHotel = useIsOnlyHotel();
  return useMemo(
    () =>
      ITEMS[place].filter(
        ({ permission, part, needsQr, isHotelTab }) =>
          can(permission) &&
          (!part || hasPart(part)) &&
          (!needsQr || hasQr) &&
          (!isHotelTab || isOnlyHotel === (place === 'tabs')),
      ),
    [place, can, hasPart, hasQr, isOnlyHotel],
  );
}
