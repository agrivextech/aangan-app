import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { Screen } from '@/components/layout/screen';
import { CardList } from '@/components/ui/card-list';
import { EmptyState } from '@/components/ui/empty-state';
import { useWaitingApprovals } from '../api/use-approvals';
import { ApprovalCard } from './approval-card';

/** What staff asked for above the limits, for an owner or manager to look at. */
export function ApprovalsScreen() {
  const t = useTranslations('approvals');
  const query = useWaitingApprovals();
  return (
    <Screen title={t('title')} backTo="/more">
      <QueryView query={query}>
        {({ data }) => (
          <CardList
            items={data}
            renderCard={(approval) => <ApprovalCard approval={approval} />}
            empty={<EmptyState title={t('empty')} description={t('emptyHint')} />}
          />
        )}
      </QueryView>
    </Screen>
  );
}
