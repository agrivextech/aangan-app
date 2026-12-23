import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { ShareRows } from '@/components/charts/share-rows';
import { SearchBox } from '@/components/ui/search-box';
import { useItemsReport } from '../api/use-sales-reports';
import type { ReportRange } from '../lib/range';
import { ReportPanel } from './report-panel';

export function DishesReport({ range }: { range: ReportRange }) {
  const t = useTranslations('reports.items');
  const { data } = useItemsReport(range);
  const [search, setSearch] = useState('');
  const wanted = search.trim().toLowerCase();
  const found = data?.filter(({ name, category }) =>
    `${name} ${category ?? ''}`.toLowerCase().includes(wanted),
  );
  return (
    <>
      <SearchBox
        label={t('search')}
        placeholder={t('search')}
        value={search}
        onChange={setSearch}
      />
      <ReportPanel title={t('title')} about={t('about')} rows={found}>
        {(rows) => (
          <ShareRows
            rows={rows.map(({ menuItemId, name, category, amount, quantity }) => ({
              key: menuItemId ?? name,
              name,
              amount,
              detail: `${category ?? t('noCategory')}, ${t('soldCount', { count: quantity })}`,
            }))}
          />
        )}
      </ReportPanel>
    </>
  );
}
