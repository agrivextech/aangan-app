import {
  type KitchenProgress,
  kitchenProgress,
  type Order,
  type OrderSection,
  sectionsBy,
} from '@/features/orders';

/** What the counter acts on first comes first: food to hand over, then food still cooking. */
export const BOARD_ORDER: KitchenProgress[] = ['ready', 'cooking', 'notSent', 'handedOver'];

export type BoardSection = OrderSection<KitchenProgress>;

export const boardSections = (orders: Order[]): BoardSection[] =>
  sectionsBy(orders, BOARD_ORDER, kitchenProgress);
