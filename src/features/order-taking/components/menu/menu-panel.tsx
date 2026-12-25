import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { ChipGroup } from '@/components/ui/chip-group';
import { EmptyState } from '@/components/ui/empty-state';
import { SearchBox } from '@/components/ui/search-box';
import { Stack } from '@/components/ui/stack';
import { TileGrid } from '@/components/ui/tile-grid';
import { toast } from '@/components/ui/toast-store';
import {
  filterItems,
  findByCode,
  findByScaleLabel,
  itemsInSubMenu,
  sellingCategories,
  sellingSubMenus,
  type PosItem,
  type PosMenu,
} from '@/features/menu';
import { useIsShort } from '@/hooks/use-content-width';
import { useLocalName } from '@/i18n/use-local-name';
import { space } from '@/theme/tokens';
import { ItemTile } from './item-tile';
import { ScanButton } from './scan-button';

export interface MenuPanelProps {
  menu: PosMenu;
  /** How many of each item are already on the unsent picks, keyed by menu item id. */
  counts: Map<string, number>;
  onPick: (item: PosItem, grams?: number) => void;
  /** Holding a dish opens its options, even when none are needed. */
  onOptions: (item: PosItem) => void;
  width: number;
}

export function MenuPanel({ menu, counts, onPick, onOptions, width }: MenuPanelProps) {
  const t = useTranslations('order.menu');
  const [query, setQuery] = useState('');
  const filter = useMenuFilter(menu);
  const isSearching = !!query.trim();
  const isShort = useIsShort();
  const filters = isSearching ? null : <MenuFilters menu={menu} filter={filter} />;
  const items = filterItems(isSearching ? menu.items : filter.items, filter.categoryId, query);
  return (
    <>
      <Stack gap={3} style={{ paddingTop: space(3), paddingBottom: space(0.5) }}>
        <MenuSearch value={query} onChange={setQuery} items={menu.items} onPick={onPick} />
        {isShort ? null : filters}
      </Stack>
      <TileGrid
        items={items}
        width={width}
        header={
          isShort && filters ? (
            <Stack gap={3} style={{ marginHorizontal: -space(2.5), paddingBottom: space(1.5) }}>
              {filters}
            </Stack>
          ) : undefined
        }
        renderTile={(item) => (
          <ItemTile
            item={item}
            count={counts.get(item.id) ?? 0}
            onPick={onPick}
            onOptions={onOptions}
          />
        )}
        empty={<EmptyState title={t('noMatch')} description={t('noMatchHint')} />}
      />
    </>
  );
}

/** Sub menu first, then a category inside it. A new sub menu starts from all its categories. */
function useMenuFilter(menu: PosMenu) {
  const [subMenuId, setSubMenuId] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const chooseSubMenu = (next: string | null) => {
    setSubMenuId(next);
    setCategoryId(null);
  };
  const items = itemsInSubMenu(menu, subMenuId);
  return { subMenuId, chooseSubMenu, categoryId, setCategoryId, items };
}

interface MenuFiltersProps {
  menu: PosMenu;
  filter: ReturnType<typeof useMenuFilter>;
}

function MenuFilters({ menu, filter }: MenuFiltersProps) {
  const t = useTranslations('order.menu');
  const localName = useLocalName();
  const chipsOf = (
    first: string,
    things: { id: string; name: string; nameNe?: string | null }[],
  ) => [
    { id: null, label: first },
    ...things.map((thing) => ({ id: thing.id, label: localName(thing) })),
  ];
  const subMenus = sellingSubMenus(menu);
  return (
    <>
      {subMenus.length ? (
        <ChipGroup
          label={t('subMenus')}
          chips={chipsOf(t('allSubMenus'), subMenus)}
          value={filter.subMenuId}
          onChange={filter.chooseSubMenu}
        />
      ) : null}
      <ChipGroup
        label={t('categories')}
        chips={chipsOf(t('all'), sellingCategories(menu, filter.items))}
        value={filter.categoryId}
        onChange={filter.setCategoryId}
      />
    </>
  );
}

interface MenuSearchProps {
  value: string;
  onChange: (value: string) => void;
  items: PosItem[];
  onPick: (item: PosItem, grams?: number) => void;
}

function MenuSearch({ value, onChange, items, onPick }: MenuSearchProps) {
  const t = useTranslations('order.menu');
  const localName = useLocalName();
  const pickCode = (code: string) => {
    const label = findByScaleLabel(items, code);
    const item = label?.item ?? findByCode(items, code);
    if (!item) toast.error(t('scanUnknown', { code }));
    else if (item.isSoldOut) toast.error(t('scanSoldOut', { name: localName(item) }));
    else onPick(item, label?.grams);
  };
  return (
    <Stack style={{ paddingHorizontal: space(4) }}>
      <SearchBox
        label={t('search')}
        value={value}
        onChange={onChange}
        placeholder={t('searchPlaceholder')}
        action={<ScanButton onCode={pickCode} />}
      />
    </Stack>
  );
}
