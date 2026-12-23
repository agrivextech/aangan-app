import { useTranslations } from 'use-intl';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/select';
import { TextField } from '@/components/ui/text-field';
import { Txt } from '@/components/ui/txt';
import { useWasteForm } from '../../hooks/use-waste-form';
import type { Shelf } from '../../types';
import { ItemLines } from '../shared/item-lines';
import { ShelfPage } from '../shared/shelf-page';
import { StoreField } from '../shared/store-field';

/** An order cooked and then cancelled is written off by itself. */
const KINDS = [
  'SPOILED',
  'BURNT',
  'SPILLED',
  'EXPIRED',
  'STAFF_MEAL',
  'COMPLIMENTARY',
  'OTHER',
] as const;

/** Written down as it goes in the bin, by whoever drops it in. */
export function WasteTab({ shelf }: { shelf: Shelf }) {
  const t = useTranslations('stock.waste');
  const form = useWasteForm(shelf);
  const isOther = form.kind === 'OTHER';
  return (
    <ShelfPage
      submitLabel={t('submit')}
      isValid={form.isValid}
      isPending={form.isPending}
      onSubmit={form.submit}
    >
      <Txt tone="inkMuted">{t('about')}</Txt>
      <StoreField
        label={t('store')}
        stores={shelf.stores}
        value={form.storeId}
        onChange={form.setStoreId}
      />
      <ItemLines form={form.amounts} items={shelf.items} />
      <Field label={t('kind')}>
        <Select
          label={t('kind')}
          value={form.kind}
          options={KINDS.map((kind) => ({ value: kind, label: t(`kinds.${kind}`) }))}
          onChange={(kind) => form.setKind(kind as (typeof KINDS)[number])}
        />
      </Field>
      <TextField
        label={t('note')}
        hint={isOther ? t('noteHint') : undefined}
        isOptional={!isOther}
        value={form.note}
        onChange={form.setNote}
      />
    </ShelfPage>
  );
}
