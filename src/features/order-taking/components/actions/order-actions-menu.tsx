import {
  ArrowRightLeft,
  Ban,
  Combine,
  EllipsisVertical,
  Printer,
  SquarePen,
  Table2,
  type LucideIcon,
} from 'lucide-react-native';
import { useState, type ComponentType } from 'react';
import { useTranslations } from 'use-intl';
import { IconButton } from '@/components/ui/icon-button';
import { MenuSheet } from '@/components/ui/menu-sheet';
import { useCan, useHasPart } from '@/features/auth';
import { liveLines, type Order } from '@/features/orders';
import { ticketsOf } from '../../lib/kitchen-tickets';
import { isUnsent } from '../../lib/line-status';
import type { OrderSheetProps } from '../../types';
import { CancelOrderSheet } from './cancel-order-sheet';
import { DetailsSheet } from './details-sheet';
import { MergeSheet } from './merge-sheet';
import { MoveItemsSheet } from './move-items-sheet';
import { ReprintSheet } from './reprint-sheet';
import { TablesSheet } from './tables-sheet';

type ActionKey = 'tables' | 'merge' | 'move' | 'details' | 'reprint' | 'cancel';

interface Action {
  key: ActionKey;
  icon: LucideIcon;
  Sheet: ComponentType<OrderSheetProps>;
}

const ACTIONS: Action[] = [
  { key: 'tables', icon: Table2, Sheet: TablesSheet },
  { key: 'merge', icon: Combine, Sheet: MergeSheet },
  { key: 'move', icon: ArrowRightLeft, Sheet: MoveItemsSheet },
  { key: 'details', icon: SquarePen, Sheet: DetailsSheet },
  { key: 'reprint', icon: Printer, Sheet: ReprintSheet },
  { key: 'cancel', icon: Ban, Sheet: CancelOrderSheet },
];

/** Which actions make sense for this order and this person right now. */
function useShownActions(order: Order) {
  const can = useCan();
  const hasTables = useHasPart()('TABLES');
  const live = liveLines(order);
  const isShown: Record<ActionKey, boolean> = {
    tables: hasTables && order.type === 'DINE_IN',
    merge: true,
    move: live.length > 0,
    details: true,
    reprint: ticketsOf(order.items).length > 0,
    cancel: live.every(isUnsent) || can('order.cancel_item'),
  };
  return can('order.edit') ? ACTIONS.filter((action) => isShown[action.key]) : [];
}

/** Everything done to an open order beyond adding dishes: tables, merge, move, void, reprint. */
export function OrderActionsMenu({ order }: { order: Order }) {
  const t = useTranslations('order.actions');
  const [isOpen, setIsOpen] = useState(false);
  const [current, setCurrent] = useState<ActionKey | null>(null);
  const actions = useShownActions(order);
  const picked = ACTIONS.find((action) => action.key === current);
  if (!actions.length) return null;
  return (
    <>
      <IconButton
        icon={EllipsisVertical}
        label={t('menu')}
        tone="ink"
        onPress={() => setIsOpen(true)}
      />
      <MenuSheet
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={t('menu')}
        actions={actions.map(({ key, icon }) => ({
          key,
          icon,
          label: t(`${key}.item`),
          isDanger: key === 'cancel',
          onPress: () => setCurrent(key),
        }))}
      />
      {picked ? <picked.Sheet order={order} onClose={() => setCurrent(null)} /> : null}
    </>
  );
}
