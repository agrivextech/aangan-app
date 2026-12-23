import { useFormatter, useTranslations } from 'use-intl';
import { Amount } from '@/components/ui/amount';
import { ListRow } from '@/components/ui/list-row';
import { Panel, PanelHeader } from '@/components/ui/panel';
import type { DrawerMovement } from '../types';

/** Cash put in and taken out this shift, newest first. */
export function MovementList({ movements }: { movements: DrawerMovement[] }) {
  const t = useTranslations('drawer.movements');
  const format = useFormatter();
  const detailOf = ({ type, by, createdAt }: DrawerMovement) =>
    t(type, { name: by, at: format.dateTime(new Date(createdAt), { timeStyle: 'short' }) });
  return (
    <Panel>
      <PanelHeader title={t('title')} description={movements.length ? undefined : t('empty')} />
      {[...movements].reverse().map((move) => (
        <ListRow
          key={move.id}
          title={move.reason}
          detail={detailOf(move)}
          trailing={<Amount paisa={move.type === 'CASH_OUT' ? -move.amount : move.amount} />}
        />
      ))}
    </Panel>
  );
}
