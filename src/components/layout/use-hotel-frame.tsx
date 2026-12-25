import { useIsOnlyHotel } from '@/features/auth';
import { HeaderActions } from './header-actions';
import type { ScreenFrame } from './screen';

/** A hotel screen is a tab where the hotel is all there is, and opened from "More" elsewhere. */
export function useHotelFrame(): ScreenFrame {
  return useIsOnlyHotel() ? { actions: <HeaderActions /> } : { backTo: '/more' };
}
