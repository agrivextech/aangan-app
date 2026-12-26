import { Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { SkeletonList } from '@/components/ui/skeleton';
import { AnnouncementBanner } from '@/features/announcements';
import { useCan, useMe, useModules } from '@/features/auth';
import { useLiveUpdates } from '@/features/live-updates';
import { useMenusSaved } from '@/features/menu';
import { usePhoneAlerts, useUrgentAlerts } from '@/features/notifications';
import { PlanBanner } from '@/features/plan';
import { PrintTroubleBanner } from '@/features/printing';
import { MaintenanceBanner, UpdateBanner } from '@/features/service';
import { CodeNeededScreen } from '@/features/sign-in-code';
import { useErrorMessage } from '@/i18n/use-error-message';
import { useOutboxSync } from '@/lib/offline/use-outbox';
import { useColors } from '@/theme/use-colors';
import { OfflineBanner } from './offline-banner';
import { partGate, useLeaveHidden } from './part-gate';

/** Everything behind sign-in: live updates, saved orders going out, and the shared banners. */
export function AppShell() {
  const colors = useColors();
  const { bottom } = useSafeAreaInsets();
  const me = useMe();
  const modules = useModules();
  useLiveUpdates(!!me.data, useUrgentAlerts());
  useOutboxSync();
  useMenusSaved(useCan()('order.add'));
  usePhoneAlerts(!!me.data);
  useLeaveHidden();
  // Which tabs there are depends on it; without a connection it opens as a restaurant.
  const isFinding = modules.isPending && modules.fetchStatus !== 'paused';
  if (me.data?.lacksCode) return <CodeNeededScreen businessName={me.data.business.name} />;
  if (!me.data || isFinding) return <Opening me={me} />;
  return (
    <View style={styles.fill}>
      <View style={styles.fill}>
        <Stack
          screenLayout={partGate}
          screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }}
        />
      </View>
      <View style={{ marginBottom: 0, paddingBottom: 0, maxHeight: bottom + 160 }}>
        <UpdateBanner />
        <MaintenanceBanner />
        <PlanBanner />
        <AnnouncementBanner />
        <PrintTroubleBanner />
        <OfflineBanner />
      </View>
    </View>
  );
}

function Opening({ me }: { me: ReturnType<typeof useMe> }) {
  const t = useTranslations('common');
  const errorMessage = useErrorMessage();
  const { top } = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: top }}>
      {me.isError ? (
        <EmptyState
          title={errorMessage(me.error)}
          action={<Button label={t('retry')} onPress={() => void me.refetch()} />}
        />
      ) : (
        <SkeletonList />
      )}
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
