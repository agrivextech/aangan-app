import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { EmptyState } from '@/components/ui/empty-state';
import { Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { measure, space } from '@/theme/tokens';
import { useCountSheet } from '../../api/use-shelf';
import { useCountForm } from '../../hooks/use-count-form';
import { NO_BOTTLES, type CountEntry } from '../../lib/bottle-count';
import type { Shelf, ShelfItem } from '../../types';
import { AmountInput } from '../shared/amount-input';
import { ItemRow } from '../shared/item-row';
import { ShelfPage } from '../shared/shelf-page';
import { StoreField } from '../shared/store-field';
import { BottleInput } from './bottle-input';

/** The few items that carry most of the money, counted every day without the expected figure. */
export function CountTab({ shelf }: { shelf: Shelf }) {
  const t = useTranslations('stock.count');
  const [storeId, setStoreId] = useState(shelf.stores[0]?.id ?? '');
  const sheet = useCountSheet(storeId);
  return (
    <>
      <Stack style={styles.store}>
        <StoreField
          label={t('store')}
          stores={shelf.stores}
          value={storeId}
          onChange={setStoreId}
        />
      </Stack>
      <QueryView query={sheet}>
        {({ items, countedToday }) =>
          items.length ? (
            <CountSheet key={storeId} storeId={storeId} items={items} />
          ) : (
            <EmptyState
              title={t(countedToday ? 'doneTitle' : 'emptyTitle')}
              description={t(countedToday ? 'doneHint' : 'emptyHint')}
            />
          )
        }
      </QueryView>
    </>
  );
}

function CountSheet({ storeId, items }: { storeId: string; items: ShelfItem[] }) {
  const t = useTranslations('stock.count');
  const form = useCountForm(storeId, items);
  const { filled, isReadable } = form;
  return (
    <ShelfPage
      submitLabel={t('submit')}
      isValid={filled > 0 && isReadable}
      isPending={form.isPending}
      onSubmit={form.submit}
      status={
        <Txt tone={isReadable ? 'inkMuted' : 'danger'} style={{ flex: 1 }}>
          {isReadable ? t('progress', { done: filled, total: items.length }) : t('unreadable')}
        </Txt>
      }
    >
      <Txt tone="inkMuted">{t('about')}</Txt>
      <Stack>
        {items.map((item) => (
          <CountRow
            key={item.id}
            item={item}
            entry={form.entries[item.id]}
            onChange={(entry) => form.setEntry(item.id, entry)}
          />
        ))}
      </Stack>
    </ShelfPage>
  );
}

interface CountRowProps {
  item: ShelfItem;
  entry: CountEntry | undefined;
  onChange: (entry: CountEntry) => void;
}

function CountRow({ item, entry, onChange }: CountRowProps) {
  const t = useTranslations('stock.count');
  return (
    <ItemRow name={item.name}>
      {item.bottleSize === null ? (
        <AmountInput
          label={t('countOf', { name: item.name })}
          unit={item.unit}
          value={typeof entry === 'string' ? entry : ''}
          onChange={onChange}
        />
      ) : (
        <BottleInput
          name={item.name}
          value={typeof entry === 'object' ? entry : NO_BOTTLES}
          onChange={onChange}
        />
      )}
    </ItemRow>
  );
}

const styles = StyleSheet.create({
  store: {
    width: '100%',
    maxWidth: measure.page,
    alignSelf: 'center',
    paddingHorizontal: space(4),
  },
});
