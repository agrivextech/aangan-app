import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { Screen } from '@/components/layout/screen';
import { ChipGroup } from '@/components/ui/chip-group';
import { useCan, useHasPart } from '@/features/auth';
import { space } from '@/theme/tokens';
import { useShelf } from '../api/use-shelf';
import { CountTab } from './count/count-tab';
import { ReceiveTab } from './receive/receive-tab';
import { RequestsTab } from './requests/requests-tab';
import { WasteTab } from './waste/waste-tab';

const TABS = ['count', 'requests', 'waste', 'receive'] as const;
type TabName = (typeof TABS)[number];

const VIEWS = { count: CountTab, requests: RequestsTab, waste: WasteTab, receive: ReceiveTab };

/** The tabs this person and this branch have a use for. */
function useTabs(): TabName[] {
  const can = useCan();
  const hasPart = useHasPart();
  const isShown: Record<TabName, boolean> = {
    count: true,
    requests: hasPart('CENTRAL_KITCHEN'),
    waste: true,
    receive: hasPart('PURCHASES') && can('purchase.manage'),
  };
  return TABS.filter((name) => isShown[name]);
}

/** Stock work done standing at the shelf. */
export function StockScreen() {
  const t = useTranslations('stock');
  const shelf = useShelf();
  const [tab, setTab] = useState<TabName>('count');
  const tabs = useTabs();
  return (
    <Screen title={t('title')} backTo="/more">
      <View style={styles.tabs}>
        <ChipGroup
          label={t('title')}
          chips={tabs.map((id) => ({ id, label: t(`tabs.${id}`) }))}
          value={tab}
          onChange={setTab}
        />
      </View>
      <QueryView query={shelf}>
        {(data) =>
          tabs.map((name) => {
            const Tab = VIEWS[name];
            return (
              // Kept in place, so a half-typed count survives a look at another tab.
              <View key={name} style={name === tab ? styles.shown : styles.hidden}>
                <Tab shelf={data} />
              </View>
            );
          })
        }
      </QueryView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  tabs: { paddingVertical: space(3) },
  shown: { flex: 1 },
  hidden: { display: 'none' },
});
