import type { Addon, PosItem, PosVariant } from '@/features/menu';
import type { CartLine } from '@/features/orders';
import { newClientId } from '@/lib/utils/client-id';

export interface Pick {
  item: PosItem;
  variant?: PosVariant;
  addons: Addon[];
  quantity: number;
  note?: string;
}

/** Names follow the API's own snapshot: "Cafe Latte (Large)". */
export function buildLine({ item, variant, addons, quantity, note }: Pick): CartLine {
  return {
    clientId: newClientId(),
    menuItemId: item.id,
    variantId: variant?.id,
    name: variant ? `${item.name} (${variant.name})` : item.name,
    nameNe:
      item.nameNe && variant ? `${item.nameNe} (${variant.nameNe ?? variant.name})` : item.nameNe,
    unitPrice: variant?.price ?? item.price,
    addons: addons.map(({ id, name, price }) => ({ addonId: id, name, price, quantity: 1 })),
    parts: item.parts?.length ? item.parts : undefined,
    quantity,
    note: note?.trim() || undefined,
  };
}
