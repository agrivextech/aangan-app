import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { CardList } from '@/components/ui/card-list';
import { Controls } from '@/components/ui/controls';
import { EmptyState } from '@/components/ui/empty-state';
import { SearchBox } from '@/components/ui/search-box';
import { Txt } from '@/components/ui/txt';
import { usePosMenu } from '@/features/menu';
import { supplyList } from '../lib/dish-supply';
import { DishSupplyRow } from './dish-supply-row';

/** What the kitchen can still make today. Tills and phones stop selling a dish at zero. */
export function DishSupply({ stationId }: { stationId: string | null }) {
  const t = useTranslations('kitchen.supply');
  const [query, setQuery] = useState('');
  const menu = usePosMenu('DINE_IN');
  return (
    <>
      <Controls>
        <Txt size="sm" tone="inkMuted">
          {t('about')}
        </Txt>
        <SearchBox
          label={t('search')}
          placeholder={t('search')}
          value={query}
          onChange={setQuery}
        />
      </Controls>
      <QueryView query={menu}>
        {({ items }) => (
          <CardList
            items={supplyList(items, stationId, query)}
            renderCard={(item) => <DishSupplyRow dish={item} />}
            empty={<EmptyState title={t('noMatch')} />}
          />
        )}
      </QueryView>
    </>
  );
}
