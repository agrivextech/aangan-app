import { type Addon, type PosItem, type PosVariant, priceOfWeight, toKilos } from '@/features/menu';
import type { CartLine } from '@/features/orders';
import { newClientId } from '@/lib/utils/client-id';

export interface Pick {
  item: PosItem;
  variant?: PosVariant;
  addons: Addon[];
  quantity: number;
  /** Only for an item sold by weight. */
  grams?: number;
  note?: string;
}

/** Names follow the API's own snapshot: "Cafe Latte (Large)", "Barfi 0.250 kg". */
export function buildLine({ item, variant, addons, quantity, grams, note }: Pick): CartLine {
  const weight = grams ? ` ${toKilos(grams)} kg` : '';
  const named = (name: string, size?: string) => `${name}${size ? ` (${size})` : ''}${weight}`;
  const price = variant?.price ?? item.price;
  return {
    clientId: newClientId(),
    menuItemId: item.id,
    variantId: variant?.id,
    name: named(item.name, variant?.name),
    nameNe: item.nameNe && named(item.nameNe, variant?.nameNe ?? variant?.name),
    unitPrice: grams ? priceOfWeight(price, grams) : price,
    grams,
    addons: addons.map(({ id, name, price }) => ({ addonId: id, name, price, quantity: 1 })),
    parts: item.parts?.length ? item.parts : undefined,
    quantity,
    note: note?.trim() || undefined,
  };
}
