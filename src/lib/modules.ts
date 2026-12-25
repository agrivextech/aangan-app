import type { components } from '@/lib/api/schema';

export type Modules = components['schemas']['ModulesDto'];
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
    'quotation.',
    'promotion.',
  ],
  hotel: ['hotel.'],
};

/** Until the branch has said what it runs, it is taken for a restaurant. */
const FIRST_GUESS: Pick<Modules, AppModule> = { restaurant: true, hotel: false };

export function isRightUsed(modules: Modules | undefined, permission: string): boolean {
  const running = modules ?? FIRST_GUESS;
  return (['restaurant', 'hotel'] as const).every(
    (side) => running[side] || !RIGHTS[side].some((start) => permission.startsWith(start)),
  );
}
