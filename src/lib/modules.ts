import type { components } from '@/lib/api/schema';

export type Modules = components['schemas']['ModulesDto'];
/** A part of Aangan that can be switched off for a branch. */
export type ModuleCode = Modules['off'][number];
export type AppModule = 'restaurant' | 'hotel';

/** Rights that mean nothing in a branch without this side. All others are shared. */
const RIGHTS: Record<AppModule, readonly string[]> = {
  restaurant: [
    'order.',
    'kitchen.',
    'delivery.',
    'menu.',
    'table.',
    'reservation.',
    'waiting_list.',
    'quotation.',
    'promotion.',
  ],
  hotel: [
    'hotel.',
    'booking.',
    'guest.',
    'folio.',
    'housekeeping.',
    'repair.',
    'lost_item.',
    'stay_request.',
  ],
};

/** Rights that mean nothing once their part is switched off. */
const PART_RIGHTS: readonly [string, ModuleCode][] = [
  ['order.', 'ORDERS'],
  ['kitchen.', 'KITCHEN'],
  ['menu.', 'MENU'],
];

/** Until the branch has said what it runs, it is taken for a restaurant. */
const FIRST_GUESS: Pick<Modules, AppModule> = { restaurant: true, hotel: false };

export function isRightUsed(modules: Modules | undefined, permission: string): boolean {
  const running = modules ?? FIRST_GUESS;
  const part = PART_RIGHTS.find(([start]) => permission.startsWith(start))?.[1];
  if (part && !hasPart(modules, part)) return false;
  return (['restaurant', 'hotel'] as const).every(
    (side) => running[side] || !RIGHTS[side].some((start) => permission.startsWith(start)),
  );
}

/** Till the branch has said, and for one that said it before parts could be hidden, all are on. */
export const hasPart = (modules: Modules | undefined, code: ModuleCode): boolean =>
  !modules?.off?.includes(code);

const METHOD_PARTS: Readonly<Record<string, ModuleCode>> = {
  CUSTOMER_CREDIT: 'CUSTOMERS',
  GIFT_VOUCHER: 'VOUCHERS',
};

/** Credit and vouchers can't pay once their part is off. */
export const isMethodUsed = (modules: Modules | undefined, type: string): boolean => {
  const part = METHOD_PARTS[type];
  return !part || hasPart(modules, part);
};
