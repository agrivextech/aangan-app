import { Plus } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { ListRow } from '@/components/ui/list-row';
import { SearchBox } from '@/components/ui/search-box';
import { Sheet } from '@/components/ui/sheet';
import { Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import type { ShelfItem } from '../../types';

export interface ItemPickerProps {
  items: ShelfItem[];
  onPick: (item: ShelfItem) => void;
}

/** Search and tap: quicker than scrolling through two hundred items. */
export function ItemPicker({ items, onPick }: ItemPickerProps) {
  const t = useTranslations('stock.items');
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button
        variant="secondary"
        size="lg"
        icon={Plus}
        label={t('add')}
        onPress={() => setIsOpen(true)}
      />
      <Sheet isOpen={isOpen} onClose={() => setIsOpen(false)} title={t('pick')}>
        <FoundItems items={items} onPick={(item) => (onPick(item), setIsOpen(false))} />
      </Sheet>
    </>
  );
}

function FoundItems({ items, onPick }: ItemPickerProps) {
  const t = useTranslations('stock.items');
  const [search, setSearch] = useState('');
  const words = search.trim().toLowerCase();
  const found = items.filter((item) => item.name.toLowerCase().includes(words));
  return (
    <Stack gap={2}>
      <SearchBox
        label={t('search')}
        placeholder={t('search')}
        value={search}
        onChange={setSearch}
      />
      {found.map((item) => (
        <ListRow
          key={item.id}
          title={item.name}
          trailing={<Txt tone="inkMuted">{item.unit}</Txt>}
          onPress={() => onPick(item)}
        />
      ))}
      {found.length ? null : <Txt tone="inkMuted">{t('none')}</Txt>}
    </Stack>
  );
}
