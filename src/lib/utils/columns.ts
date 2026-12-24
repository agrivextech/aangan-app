/** Dealt left to right, so what comes first stays along the top. */
export function dealInto<T>(items: T[], count: number): T[][] {
  return Array.from({ length: count }, (_, column) =>
    items.filter((_item, index) => index % count === column),
  );
}

/** Cut into rows of the same length; the last one may be shorter. */
export function rowsOf<T>(items: T[], length: number): T[][] {
  return Array.from({ length: Math.ceil(items.length / length) }, (_, row) =>
    items.slice(row * length, (row + 1) * length),
  );
}
