import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { Sheet } from '@/components/ui/sheet';
import { TextField } from '@/components/ui/text-field';
import type { AddonGroup, NotePreset, PosItem } from '@/features/menu';
import type { CartLine } from '@/features/orders';
import { useLocalName } from '@/i18n/use-local-name';
import { formatMoney } from '@/lib/format/money';
import { AddonOptions } from './addon-options';
import { NoteField } from './note-field';
import { useItemChoice, type ItemChoice } from './use-item-choice';
import { VariantOptions } from './variant-options';

export interface ItemSheetProps {
  item: PosItem | null;
  /** Grams from a scale's label, when that is how it was picked. */
  weighed?: number;
  groups: AddonGroup[];
  presets: NotePreset[];
  onAdd: (line: CartLine) => void;
  onClose: () => void;
}

/** Size, add-ons and a note for one dish. Keyed so every dish opens with a fresh choice. */
export function ItemSheet({ item, ...rest }: ItemSheetProps) {
  return item ? <ItemChoiceSheet key={item.id} item={item} {...rest} /> : null;
}

function ItemChoiceSheet(props: ItemSheetProps & { item: PosItem }) {
  const { item, weighed, groups, presets, onAdd, onClose } = props;
  const t = useTranslations('order.item');
  const localName = useLocalName();
  const choice = useItemChoice(item, groups, weighed);
  const add = () => {
    onAdd(choice.line());
    onClose();
  };
  return (
    <Sheet
      isOpen
      onClose={onClose}
      title={localName(item)}
      footer={
        <>
          <QuantityStepper
            name={localName(item)}
            value={choice.quantity}
            onChange={choice.setQuantity}
            max={item.left ?? undefined}
          />
          <Button
            isWide
            isDisabled={!choice.isReady}
            label={t('add', { amount: formatMoney(choice.total) })}
            onPress={add}
          />
        </>
      }
    >
      <ChoiceBody item={item} choice={choice} presets={presets} />
    </Sheet>
  );
}

interface ChoiceBodyProps {
  item: PosItem;
  choice: ItemChoice;
  presets: NotePreset[];
}

function ChoiceBody({ item, choice, presets }: ChoiceBodyProps) {
  const t = useTranslations('order.item');
  return (
    <>
      {item.isByWeight ? (
        <TextField
          label={t('weight')}
          value={choice.kilos}
          onChange={choice.setKilos}
          placeholder="0.250"
          maxLength={7}
          input={{ keyboardType: 'decimal-pad' }}
        />
      ) : null}
      <VariantOptions
        variants={item.variants}
        value={choice.variantId}
        onChange={choice.setVariantId}
      />
      {choice.groups.map((group) => (
        <AddonOptions
          key={group.id}
          group={group}
          picked={choice.picked}
          isShort={choice.unmet.includes(group)}
          onToggle={choice.toggle}
        />
      ))}
      <NoteField value={choice.note} onChange={choice.setNote} presets={presets} />
    </>
  );
}
