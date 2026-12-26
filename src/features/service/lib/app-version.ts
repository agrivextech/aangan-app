/** Compared number by number: 0.10 is newer than 0.9. */
export function isOlder(version: string, than: string): boolean {
  const [a = [], b = []] = [version, than].map((text) => text.split('.').map(Number));
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const gap = (a[i] ?? 0) - (b[i] ?? 0);
    if (gap) return gap < 0;
  }
  return false;
}
