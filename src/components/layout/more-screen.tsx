import { useRouter } from 'expo-router';
import { BellRing } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { ListRow } from '@/components/ui/list-row';
import { Panel } from '@/components/ui/panel';
import { ScrollBody } from '@/components/ui/scroll-body';
import { AccountPanels, useMe } from '@/features/auth';
import { DailySummaryPanel } from '@/features/daily-summary';
import { AlertChoices } from '@/features/notifications';
import { SupportPanel } from '@/features/service';
import { useColors } from '@/theme/use-colors';
import { Screen } from './screen';
import { useNavItems } from './use-nav-items';

/** The sections without a tab, then the account and this phone's settings. */
export function MoreScreen() {
  const t = useTranslations('shell.nav');
  const router = useRouter();
  const colors = useColors();
  const { data: me } = useMe();
  const items = useNavItems('more');
  return (
    <Screen title={t('more')} detail={me?.branch.name}>
      <ScrollBody>
        {items.length ? (
          <Panel>
            {items.map(({ href, label, icon: Icon }, index) => (
              <ListRow
                key={href}
                title={t(label)}
                leading={<Icon size={20} color={colors.brand} />}
                isLast={index === items.length - 1}
                onPress={() => router.push(href)}
              />
            ))}
          </Panel>
        ) : null}
        <AlertsPanel />
        <DailySummaryPanel />
        <AccountPanels />
        <SupportPanel />
      </ScrollBody>
    </Screen>
  );
}

function AlertsPanel() {
  const t = useTranslations('notifications.choices');
  const colors = useColors();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Panel>
      <ListRow
        title={t('title')}
        detail={t('row')}
        leading={<BellRing size={20} color={colors.brand} />}
        isLast
        onPress={() => setIsOpen(true)}
      />
      <AlertChoices isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </Panel>
  );
}
