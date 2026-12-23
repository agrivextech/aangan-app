export const kitchenKeys = {
  all: () => ['kitchen'] as const,
  tickets: (status: 'OPEN' | 'DONE', stationId: string | null) =>
    ['kitchen', status, stationId] as const,
  stations: () => ['kitchen', 'stations'] as const,
};
