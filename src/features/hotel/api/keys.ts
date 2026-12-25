export const hotelKeys = {
  all: () => ['hotel'] as const,
  of: (part: string) => ['hotel', part] as const,
};
