export const shelfKeys = {
  all: () => ['shelf'] as const,
  shelf: () => ['shelf', 'items'] as const,
  sheet: (storeId: string) => ['shelf', 'count-sheet', storeId] as const,
  requests: () => ['shelf', 'requests'] as const,
  orders: () => ['shelf', 'orders'] as const,
};
