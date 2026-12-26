import {
  Ban,
  Check,
  CircleCheck,
  HandCoins,
  Pencil,
  PiggyBank,
  Undo2,
  UserX,
} from 'lucide-react-native';
import { useTranslations } from 'use-intl';
import type { MenuAction } from '@/components/ui/menu-sheet';
import { useCan } from '@/features/auth';
import { isEditable, isEnding, NEXT_STATUSES, type BookingEnding } from '../lib/booking-status';
import { depositMoves, type DepositMove } from '../lib/deposit';
import type { Booking, BookingMove } from '../types';
import { useMove } from './use-move';

export type OpenSheet = DepositMove | BookingEnding | 'seat';

const DEPOSIT_ICONS = { take: HandCoins, return: Undo2, keep: PiggyBank };
const MOVE_ICONS = { CONFIRMED: Check, COMPLETED: CircleCheck, CANCELLED: Ban, NO_SHOW: UserX };

interface BookingMenu {
  booking: Booking;
  onEdit: () => void;
  onOpen: (sheet: OpenSheet) => void;
}

/** Everything but seating: edit, deposits, and the moves the API allows from here. */
export function useBookingMenu({ booking, onEdit, onOpen }: BookingMenu): MenuAction[] {
  const t = useTranslations('bookings');
  const can = useCan();
  const { move } = useMove(booking);
  const actions: MenuAction[] = [];
  const mayEdit = can('reservation.edit');
  if (mayEdit && isEditable(booking.status)) {
    actions.push({ key: 'edit', label: t('edit'), icon: Pencil, onPress: onEdit });
  }
  for (const deposit of depositMoves(booking, can)) {
    actions.push({
      key: deposit,
      label: t(`deposit.${deposit}.action`),
      icon: DEPOSIT_ICONS[deposit],
      onPress: () => onOpen(deposit),
    });
  }
  const isOther = (status: BookingMove) => mayEdit && status !== 'SEATED';
  for (const status of NEXT_STATUSES[booking.status].filter(isOther)) {
    actions.push({
      key: status,
      label: t(`move.${status}`),
      icon: MOVE_ICONS[status as keyof typeof MOVE_ICONS],
      isDanger: isEnding(status),
      onPress: () => (isEnding(status) ? onOpen(status) : void move(status)),
    });
  }
  return actions;
}
