import { useState } from 'react';
import { FlatList } from 'react-native';
import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { EmptyState } from '@/components/ui/empty-state';
import { SearchBox } from '@/components/ui/search-box';
import { Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { usePosMenu } from '@/features/menu';
import { space } from '@/theme/tokens';
import { supplyList } from '../lib/dish-supply';
import { DishSupplyRow } from './dish-supply-row';

/** What the kitchen can still make today. Tills and phones stop selling a dish at zero. */
export function DishSupply({ stationId }: { stationId: string | null }) {
  const t = useTranslations('kitchen.supply');
  const [query, setQuery] = useState('');
  const menu = usePosMenu('DINE_IN');
  return (
    <>
      <Stack gap={2} style={{ paddingHorizontal: space(4), paddingBottom: space(3) }}>
        <Txt size="sm" tone="inkMuted">
          {t('about')}
        </Txt>
        <SearchBox
          label={t('search')}
          placeholder={t('search')}
          value={query}
          onChange={setQuery}
        />
      </Stack>
      <QueryView query={menu}>
        {({ items }) => (
          <FlatList
            data={supplyList(items, stationId, query)}
            keyExtractor={(dish) => dish.id}
            renderItem={({ item }) => <DishSupplyRow dish={item} />}
            ListEmptyComponent={<EmptyState title={t('noMatch')} />}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingHorizontal: space(4), paddingBottom: space(4) }}
          />
        )}
      </QueryView>
    </>
  );
}
