import { useQueryClient } from '@tanstack/react-query';
import { useState, type ComponentType } from 'react';
import { useTranslations } from 'use-intl';
import { Screen } from '@/components/layout/screen';
import { ChipGroup } from '@/components/ui/chip-group';
import { Controls } from '@/components/ui/controls';
import { ScrollBody } from '@/components/ui/scroll-body';
import { Stack } from '@/components/ui/stack';
import { useRuns } from '@/features/auth';
import { usePullRefresh } from '@/hooks/use-pull-refresh';
import { space } from '@/theme/tokens';
import { reportKeys } from '../api/keys';
import { presetRange, type ReportRange } from '../lib/range';
import { DishesReport } from './dishes-report';
import { MoneyReport } from './money-report';
import { ProfitReport } from './profit-report';
import { RangePicker } from './range-picker';
import { SalesReport } from './sales-report';
import { StaffReport } from './staff-report';

const REPORTS = {
  sales: SalesReport,
  dishes: DishesReport,
  money: MoneyReport,
  staff: StaffReport,
  profit: ProfitReport,
} satisfies Record<string, ComponentType<{ range: ReportRange }>>;

type ReportName = keyof typeof REPORTS;
const NAMES = Object.keys(REPORTS) as ReportName[];

const FOOD_ONLY: ReportName[] = ['dishes', 'profit'];

/** The dates stay when switching reports, so one week can be read from every side. */
export function ReportsScreen() {
  const t = useTranslations('reports');
  const client = useQueryClient();
  const [range, setRange] = useState(() => presetRange('week'));
  const [name, setName] = useState<ReportName>('sales');
  const pull = usePullRefresh(() => client.invalidateQueries({ queryKey: reportKeys.all() }));
  const Report = REPORTS[name];
  const hasMenu = useRuns('restaurant');
  const names = NAMES.filter((id) => hasMenu || !FOOD_ONLY.includes(id));
  return (
    <Screen title={t('title')} backTo="/more">
      <Stack gap={3} style={{ paddingTop: space(3) }}>
        <Controls>
          <RangePicker range={range} onChange={setRange} />
        </Controls>
        <ChipGroup
          label={t('tabsLabel')}
          chips={names.map((id) => ({ id, label: t(`tabs.${id}`) }))}
          value={name}
          onChange={setName}
        />
      </Stack>
      <ScrollBody isFull key={name} {...pull}>
        <Report range={range} />
      </ScrollBody>
    </Screen>
  );
}
