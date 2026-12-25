import { useTranslations } from 'use-intl';
import { Badge } from '@/components/ui/badge';
import { ListRow } from '@/components/ui/list-row';
import { Panel } from '@/components/ui/panel';
import { Section } from '@/components/ui/section';
import { formatMoney } from '@/lib/format/money';
import { useMyTargets, type MyTarget } from '../api/use-my-targets';

const isMoney = ({ measure }: MyTarget) => measure === 'SERVED_SALES' || measure === 'BILLED_SALES';

/** The person's own targets for the month. Rewards count once the month is approved. */
export function MyTargets() {
  const t = useTranslations('attendance.targets');
  const { data } = useMyTargets();
  if (!data?.length) return null;
  return (
    <Section title={t('title')}>
      <Panel>
        {data.map((target, index) => (
          <TargetRow key={target.ruleId} target={target} isLast={index === data.length - 1} />
        ))}
      </Panel>
    </Section>
  );
}

function TargetRow({ target, isLast }: { target: MyTarget; isLast: boolean }) {
  const t = useTranslations('attendance.targets');
  const { rule, achieved, earned } = target;
  const amount = (value: number) =>
    isMoney(target) ? formatMoney(value, { whole: true }) : String(value);
  const detail = target.target
    ? t('reachedOf', { reached: amount(achieved), target: amount(target.target) })
    : t('reached', { reached: amount(achieved) });
  return (
    <ListRow
      title={rule}
      detail={detail}
      isLast={isLast}
      trailing={
        <Badge
          label={earned ? formatMoney(earned, { whole: true }) : t('notYet')}
          tone={earned ? 'success' : 'neutral'}
        />
      }
    />
  );
}
