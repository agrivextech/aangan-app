export const orderKeys = {
  all: () => ['orders'] as const,
  open: () => ['orders', 'open'] as const,
  detail: (id: string) => ['orders', id] as const,
  pickup: (type: string) => ['orders', 'pickup', type] as const,
  deliveries: () => ['orders', 'deliveries'] as const,
};
