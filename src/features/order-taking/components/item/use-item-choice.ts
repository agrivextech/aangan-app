import { useState } from 'react';
import { type AddonGroup, groupsFor, type PosItem } from '@/features/menu';
import { lineTotal } from '@/features/orders';
import { togglePick, unmetGroups } from '../../lib/addon-rules';
import { buildLine } from '../../lib/build-line';

const firstLeft = ({ variants }: PosItem) => variants.find((v) => !v.isSoldOut) ?? variants[0];

/** The picker's state: the first variant left is preselected because it is what most guests order. */
export function useItemChoice(item: PosItem, allGroups: AddonGroup[]) {
  const groups = groupsFor(item, allGroups);
  const [variantId, setVariantId] = useState(() => firstLeft(item)?.id);
  const [picked, setPicked] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const variant = item.variants.find((v) => v.id === variantId);
  const addons = groups.flatMap((g) => g.addons).filter((addon) => picked.includes(addon.id));
  const line = () => buildLine({ item, variant, addons, quantity, note });
  return {
    groups,
    variantId,
    setVariantId,
    picked,
    toggle: (group: AddonGroup, addonId: string) =>
      setPicked((current) => togglePick(current, group, addonId)),
    quantity,
    setQuantity,
    note,
    setNote,
    total: lineTotal({
      unitPrice: variant?.price ?? item.price,
      addons: addons.map((addon) => ({ price: addon.price, quantity: 1 })),
      quantity,
    }),
    unmet: unmetGroups(picked, groups),
    line,
  };
}

export type ItemChoice = ReturnType<typeof useItemChoice>;
