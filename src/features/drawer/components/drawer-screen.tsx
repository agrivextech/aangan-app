import { useState } from 'react';
import { useFormatter, useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { Screen } from '@/components/layout/screen';
import { EmptyState } from '@/components/ui/empty-state';
import { ScrollBody } from '@/components/ui/scroll-body';
import { Txt } from '@/components/ui/txt';
import { useCan } from '@/features/auth';
import { usePullRefresh } from '@/hooks/use-pull-refresh';
import { formatMoney } from '@/lib/format/money';
import { useCurrentDrawer } from '../api/use-drawer';
import type { Drawer } from '../types';
import { ClosedCard } from './closed-card';
import { DrawerActions } from './drawer-actions';
import { MovementList } from './movement-list';
import { OpenDrawerCard } from './open-drawer-card';
import { XReport } from './x-report';

/** This person's cash: open a drawer with a float, move cash during the shift, count it at the end. */
export function DrawerScreen() {
  const t = useTranslations('drawer');
  const current = useCurrentDrawer();
  const [closed, setClosed] = useState<Drawer | null>(null);
  const pull = usePullRefresh(current.refetch);
  return (
    <Screen title={t('title')} backTo="/more">
      <QueryView query={current}>
        {(drawer) => (
          <ScrollBody {...pull}>
            {drawer ? <DrawerView drawer={drawer} onClosed={setClosed} /> : null}
            {!drawer && closed ? (
              <ClosedCard drawer={closed} onDone={() => setClosed(null)} />
            ) : null}
            {!drawer && !closed ? <NoDrawer /> : null}
          </ScrollBody>
        )}
      </QueryView>
    </Screen>
  );
}

interface DrawerViewProps {
  drawer: Drawer;
  onClosed: (drawer: Drawer) => void;
}

/**
 * Expected cash stays hidden from the cashier, so the count at the end is blind; managers
 * who can see reports get the running X report too.
 */
function DrawerView({ drawer, onClosed }: DrawerViewProps) {
  const t = useTranslations('drawer');
  const format = useFormatter();
  const can = useCan();
  return (
    <>
      <Txt tone="inkMuted">
        {t('openSince', {
          name: drawer.openedBy,
          at: format.dateTime(new Date(drawer.openedAt), { timeStyle: 'short' }),
          float: formatMoney(drawer.summary.openingFloat),
        })}
      </Txt>
      {can('cash.manage') ? <DrawerActions drawer={drawer} onClosed={onClosed} /> : null}
      {can('report.view') ? <XReport drawer={drawer} /> : null}
      <MovementList movements={drawer.movements} />
    </>
  );
}

/** Whoever may only look is told there is none, not asked to open one. */
function NoDrawer() {
  const t = useTranslations('drawer');
  if (useCan()('cash.manage')) return <OpenDrawerCard />;
  return <EmptyState title={t('noneOpen')} />;
}
