import { useState } from 'react';
import { type AddonGroup, groupsFor, parseKilos, type PosItem, toKilos } from '@/features/menu';
import { lineTotal } from '@/features/orders';
import { togglePick, unmetGroups } from '../../lib/addon-rules';
import { buildLine } from '../../lib/build-line';

const firstLeft = ({ variants }: PosItem) => variants.find((v) => !v.isSoldOut) ?? variants[0];

/** The picker's state: the first variant left is preselected because it is what most guests order. */
export function useItemChoice(item: PosItem, allGroups: AddonGroup[], weighed?: number) {
  const groups = groupsFor(item, allGroups);
  const [variantId, setVariantId] = useState(() => firstLeft(item)?.id);
  const [picked, setPicked] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [kilos, setKilos] = useState(() => (weighed ? toKilos(weighed) : ''));
  const [note, setNote] = useState('');
  const variant = item.variants.find((v) => v.id === variantId);
  const addons = groups.flatMap((g) => g.addons).filter((addon) => picked.includes(addon.id));
  const grams = item.isByWeight ? (parseKilos(kilos) ?? undefined) : undefined;
  const line = () => buildLine({ item, variant, addons, quantity, grams, note });
  const unmet = unmetGroups(picked, groups);
  const isWeightMissing = item.isByWeight && !grams;
  return {
    groups,
    variantId,
    setVariantId,
    picked,
    toggle: (group: AddonGroup, addonId: string) =>
      setPicked((current) => togglePick(current, group, addonId)),
    quantity,
    setQuantity,
    kilos,
    setKilos,
    note,
    setNote,
    total: isWeightMissing ? 0 : lineTotal(line()),
    unmet,
    isReady: unmet.length === 0 && !isWeightMissing,
    line,
  };
}

export type ItemChoice = ReturnType<typeof useItemChoice>;
