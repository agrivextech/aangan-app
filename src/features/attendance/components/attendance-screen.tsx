import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { MapPin } from 'lucide-react-native';
import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { Screen } from '@/components/layout/screen';
import { ListRow } from '@/components/ui/list-row';
import { Panel } from '@/components/ui/panel';
import { ScrollBody } from '@/components/ui/scroll-body';
import { useCan } from '@/features/auth';
import { usePullRefresh } from '@/hooks/use-pull-refresh';
import { useColors } from '@/theme/use-colors';
import { attendanceKeys, useClock } from '../api/use-clock';
import { ClockCard } from './clock-card';
import { MyDays } from './my-days';
import { MyTargets } from './my-targets';
import { TeamToday } from './team-today';
import { WaitingPhones } from './waiting-phones';

/** Clocking in and out, with the team and its phones for whoever manages staff. */
export function AttendanceScreen() {
  const t = useTranslations('attendance');
  const client = useQueryClient();
  const can = useCan();
  const clock = useClock();
  const pull = usePullRefresh(() => client.invalidateQueries({ queryKey: attendanceKeys.all() }));
  return (
    <Screen title={t('title')} backTo="/more">
      <QueryView query={clock}>
        {(data) => (
          <ScrollBody gap={5} {...pull}>
            <ClockCard clock={data} />
            {can('attendance.approve') ? <WaitingPhones /> : null}
            {can('attendance.view') ? <TeamToday /> : null}
            <MyTargets />
            <MyDays />
            {can('attendance.edit') ? <SetupRow isOn={data.usesPhone} /> : null}
          </ScrollBody>
        )}
      </QueryView>
    </Screen>
  );
}

function SetupRow({ isOn }: { isOn: boolean }) {
  const t = useTranslations('attendance.setup');
  const router = useRouter();
  const colors = useColors();
  return (
    <Panel>
      <ListRow
        title={t('title')}
        detail={t(isOn ? 'isOn' : 'isOff')}
        leading={<MapPin size={20} color={colors.brand} />}
        isLast
        onPress={() => router.push('/attendance-setup')}
      />
    </Panel>
  );
}
