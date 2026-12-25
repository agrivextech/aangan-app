import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { EmptyState } from '@/components/ui/empty-state';
import { Stack } from '@/components/ui/stack';
import { TextField } from '@/components/ui/text-field';
import { Txt } from '@/components/ui/txt';
import { useRequests } from '../../api/use-requests';
import { useAskForm } from '../../hooks/use-ask-form';
import { canAsk } from '../../lib/ask-from';
import type { Shelf } from '../../types';
import { ItemLines } from '../shared/item-lines';
import { KitchenField } from '../shared/kitchen-field';
import { ShelfPage } from '../shared/shelf-page';
import { StoreField } from '../shared/store-field';
import { RequestCard } from './request-card';

/** Ask another store for items, then follow what happened to earlier requests. */
export function RequestsTab({ shelf }: { shelf: Shelf }) {
  const t = useTranslations('stock.requests');
  if (!canAsk(shelf))
    return <EmptyState title={t('oneStoreTitle')} description={t('oneStoreHint')} />;
  return <AskPage shelf={shelf} />;
}

function AskPage({ shelf }: { shelf: Shelf }) {
  const t = useTranslations('stock.requests');
  const form = useAskForm(shelf);
  return (
    <ShelfPage
      submitLabel={t('submit')}
      isValid={form.amounts.isValid}
      isPending={form.isPending}
      onSubmit={form.submit}
    >
      <KitchenField shelf={shelf} value={form.kitchenId} onChange={form.setKitchenId} />
      <StoreField
        label={t('store')}
        stores={shelf.stores}
        value={form.storeId}
        onChange={form.setStoreId}
      />
      <ItemLines form={form.amounts} items={shelf.items} />
      <TextField label={t('note')} isOptional value={form.note} onChange={form.setNote} />
      <EarlierRequests />
    </ShelfPage>
  );
}

function EarlierRequests() {
  const t = useTranslations('stock.requests');
  const requests = useRequests();
  return (
    <Stack gap={2.5}>
      <Txt size="md" weight="semibold" accessibilityRole="header">
        {t('earlier')}
      </Txt>
      <QueryView query={requests}>
        {(rows) =>
          rows.length ? (
            rows.map((request) => <RequestCard key={request.id} request={request} />)
          ) : (
            <Txt tone="inkMuted">{t('empty')}</Txt>
          )
        }
      </QueryView>
    </Stack>
  );
}
