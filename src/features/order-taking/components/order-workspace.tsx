import { useState, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { Screen } from '@/components/layout/screen';
import {
  menuAfterPicks,
  needsChoice,
  usePosMenu,
  type PosItem,
  type PosMenu,
} from '@/features/menu';
import { HOME_PATHS, type Order, useOpenTime } from '@/features/orders';
import { useTableLabel } from '@/features/tables';
import { useBackHandler } from '@/hooks/use-back-handler';
import { useColors } from '@/theme/use-colors';
import { useOrderTicket, type OrderTicket } from '../api/use-order-ticket';
import { buildLine } from '../lib/build-line';
import type { OrderTarget } from '../types';
import { OrderActionsMenu } from './actions/order-actions-menu';
import { ItemSheet, type ItemSheetProps } from './item/item-sheet';
import { MenuPanel } from './menu/menu-panel';
import { TicketBar } from './ticket/ticket-bar';
import { TicketPanel } from './ticket/ticket-panel';

/** From this width the ticket stays open beside the menu, as on a tablet. */
const SIDE_BY_SIDE = 768;
const TICKET_WIDTH = 360;

export interface OrderWorkspaceProps {
  target: OrderTarget;
  order?: Order;
  barAction?: ReactNode;
}

/** The menu fills the phone and the ticket opens over it; a tablet shows both. */
export function OrderWorkspace({ target, order, barAction }: OrderWorkspaceProps) {
  const ticket = useOrderTicket(target, order);
  const menu = usePosMenu(ticket.type, ticket.channel);
  const { width } = useWindowDimensions();
  const [isTicketOpen, setIsTicketOpen] = useState(!!order && order.status !== 'OPEN');
  const isWide = width >= SIDE_BY_SIDE;
  const showsMenu = isWide || !isTicketOpen;
  useBackHandler(!isWide && isTicketOpen && ticket.isEditable, () => setIsTicketOpen(false));
  return (
    <OrderFrame ticket={ticket} target={target} action={barAction}>
      <QueryView query={menu}>
        {(data) => (
          <View style={styles.fill}>
            {showsMenu ? (
              <MenuSide menu={data} ticket={ticket} width={isWide ? width - TICKET_WIDTH : width} />
            ) : null}
            {isWide || isTicketOpen ? (
              <TicketSide isWide={isWide}>
                <TicketPanel
                  ticket={ticket}
                  presets={data.notePresets}
                  onAddMore={isWide ? undefined : () => setIsTicketOpen(false)}
                />
              </TicketSide>
            ) : null}
          </View>
        )}
      </QueryView>
      {showsMenu && !isWide ? (
        <TicketBar ticket={ticket} onOpen={() => setIsTicketOpen(true)} />
      ) : null}
    </OrderFrame>
  );
}

interface OrderFrameProps {
  ticket: OrderTicket;
  target: OrderTarget;
  action?: ReactNode;
  children: ReactNode;
}

/** What the order is for, how long it has been open, and the way back to where it came from. */
function OrderFrame({ ticket, target, action, children }: OrderFrameProps) {
  const t = useTranslations('order.bar');
  const { order, type } = ticket;
  const tables = useTableLabel(order?.tableIds ?? ('tableId' in target ? [target.tableId] : []));
  const openFor = useOpenTime(order?.openedAt ?? new Date()).label;
  return (
    <Screen
      title={type === 'DINE_IN' ? tables || t('table') : t(`kind.${type}`)}
      detail={order ? t('orderAge', { number: order.number, age: openFor }) : t('newOrder')}
      backTo={HOME_PATHS[type]}
      actions={
        <>
          {action}
          {order?.status === 'OPEN' ? <OrderActionsMenu order={order} /> : null}
        </>
      }
    >
      {children}
    </Screen>
  );
}

type Picking = Pick<ItemSheetProps, 'item' | 'weighed'>;
const NOTHING: Picking = { item: null };

interface MenuSideProps {
  menu: PosMenu;
  ticket: OrderTicket;
  width: number;
}

function MenuSide({ menu, ticket, width }: MenuSideProps) {
  const [picking, setPicking] = useState(NOTHING);
  const counts = countsOf(ticket);
  const pick = (item: PosItem, weighed?: number) =>
    needsChoice(item, menu.addonGroups)
      ? setPicking({ item, weighed })
      : ticket.add(buildLine({ item, addons: [], quantity: 1 }));
  return (
    <View style={styles.menu}>
      <MenuPanel
        menu={menuAfterPicks(menu, counts)}
        counts={counts}
        onPick={pick}
        onOptions={(item) => setPicking({ item })}
        width={width}
      />
      <ItemSheet
        {...picking}
        groups={menu.addonGroups}
        presets={menu.notePresets}
        onAdd={ticket.add}
        onClose={() => setPicking(NOTHING)}
      />
    </View>
  );
}

function TicketSide({ isWide, children }: { isWide: boolean; children: ReactNode }) {
  const colors = useColors();
  return (
    <View
      style={[
        isWide ? { width: TICKET_WIDTH, borderLeftWidth: 1 } : styles.menu,
        { borderColor: colors.line },
      ]}
    >
      {children}
    </View>
  );
}

/** How many of each dish are on the unsent picks. */
function countsOf(ticket: OrderTicket): Map<string, number> {
  const counts = new Map<string, number>();
  for (const line of ticket.lines) {
    counts.set(line.menuItemId, (counts.get(line.menuItemId) ?? 0) + line.quantity);
  }
  return counts;
}

const styles = StyleSheet.create({
  fill: { flex: 1, flexDirection: 'row' },
  menu: { flex: 1, minWidth: 0 },
});
