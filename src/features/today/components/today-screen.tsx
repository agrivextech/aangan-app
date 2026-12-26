import { useQueryClient } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useRouter } from 'expo-router';
import { useTranslations } from 'use-intl';
import { ShareRows } from '@/components/charts/share-rows';
import { Screen } from '@/components/layout/screen';
import { Button } from '@/components/ui/button';
import { Panel, PanelHeader } from '@/components/ui/panel';
import { PanelColumns } from '@/components/ui/panel-columns';
import { ScrollBody } from '@/components/ui/scroll-body';
import { Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useCan, useHasPart, useMe, useRuns } from '@/features/auth';
import {
  DailySalesChart,
  HourlySalesChart,
  presetRange,
  reportKeys,
  useItemsReport,
} from '@/features/reports';
import { usePullRefresh } from '@/hooks/use-pull-refresh';
import { addDays, kathmanduToday } from '@/lib/format/kathmandu-time';
import { AttentionList } from './attention-list';
import { HotelStats } from './hotel-stats';
import { TodayStats } from './today-stats';

const TREND_DAYS = 14;
const TOP_DISHES = 5;

/** The owner's look at the day: today against last week, what needs a decision, how the week went. */
export function TodayScreen({ actions }: { actions?: ReactNode }) {
  const t = useTranslations('today');
  const router = useRouter();
  const client = useQueryClient();
  const { data: me } = useMe();
  const can = useCan();
  const hasHotel = useRuns('hotel');
  const hasDesk = useHasPart()('FRONT_DESK') && hasHotel;
  const hasMenu = useRuns('restaurant');
  const pull = usePullRefresh(() => client.invalidateQueries({ queryKey: reportKeys.all() }));
  const today = kathmanduToday();
  return (
    <Screen title={me?.branch.name ?? ''} actions={actions}>
      <ScrollBody isFull {...pull}>
        {hasDesk && can('hotel.view') ? <HotelStats /> : null}
        <TodayStats />
        <PanelColumns>
          <AttentionList />
          <ChartPanel title={t('hourly.title')} about={t('hourly.about')}>
            <HourlySalesChart range={presetRange('today')} />
          </ChartPanel>
          {hasMenu ? <TopDishes /> : null}
          <ChartPanel title={t('daily.title', { days: TREND_DAYS })} about={t('daily.about')}>
            <DailySalesChart range={{ from: addDays(today, 1 - TREND_DAYS), to: today }} />
          </ChartPanel>
        </PanelColumns>
        <Button
          variant="secondary"
          size="lg"
          label={t('seeReport')}
          onPress={() => router.push('/reports')}
        />
      </ScrollBody>
    </Screen>
  );
}

interface ChartPanelProps {
  title: string;
  about: string;
  children: ReactNode;
}

function ChartPanel({ title, about, children }: ChartPanelProps) {
  return (
    <Panel>
      <PanelHeader title={title} description={about} />
      <Stack pad={4}>{children}</Stack>
    </Panel>
  );
}

/** The week's five best sellers, with a bar for each one's share against the first. */
function TopDishes() {
  const t = useTranslations('today.top');
  const { data } = useItemsReport(presetRange('week'));
  if (!data) return null;
  return (
    <Panel>
      <PanelHeader title={t('title')} description={t('about')} />
      {data.length ? (
        <ShareRows
          rows={data.slice(0, TOP_DISHES).map(({ menuItemId, name, amount, quantity }) => ({
            key: menuItemId ?? name,
            name,
            amount,
            detail: t('sold', { count: quantity }),
          }))}
        />
      ) : (
        <Stack pad={4}>
          <Txt tone="inkMuted">{t('none')}</Txt>
        </Stack>
      )}
    </Panel>
  );
}
