import { IfCan } from '@/features/auth';
import { Plus } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { Screen, ScreenFooter } from '@/components/layout/screen';
import { Button } from '@/components/ui/button';
import { CardList } from '@/components/ui/card-list';
import { EmptyState } from '@/components/ui/empty-state';
import { useOpenRepairs } from '../../api/use-house';
import { RepairCard } from './repair-card';
import { ReportSheet } from './report-sheet';

/** What is broken in the building, until it is fixed. */
export function RepairsScreen() {
  const nav = useTranslations('shell.nav');
  const t = useTranslations('hotel.repairs');
  const query = useOpenRepairs();
  const [isReporting, setIsReporting] = useState(false);
  return (
    <Screen
      title={nav('repairs')}
      backTo="/more"
      footer={
        <IfCan right="repair.add">
          {' '}
          <ScreenFooter>
            <Button size="lg" icon={Plus} label={t('add')} onPress={() => setIsReporting(true)} />
          </ScreenFooter>
        </IfCan>
      }
    >
      <QueryView query={query}>
        {(repairs) => (
          <CardList
            items={repairs}
            renderCard={(repair) => <RepairCard repair={repair} />}
            empty={<EmptyState title={t('emptyTitle')} description={t('emptyAbout')} />}
            refetch={query.refetch}
          />
        )}
      </QueryView>
      {isReporting ? <ReportSheet onClose={() => setIsReporting(false)} /> : null}
    </Screen>
  );
}
