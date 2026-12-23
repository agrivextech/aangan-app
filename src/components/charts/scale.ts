const STEPS = [1, 2, 2.5, 5, 10];

/** The smallest round number at or above the value: 1, 2, 2.5 or 5 times a power of ten. */
export function niceCeiling(value: number): number {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = STEPS.find((candidate) => candidate * power >= value) ?? 10;
  return step * power;
}

/** Gridline values from zero to a round top, evenly spaced. */
export function ticksFor(max: number, count = 4): number[] {
  const top = niceCeiling(max);
  return Array.from({ length: count + 1 }, (_, index) => (top / count) * index);
}

/** Every nth label, so at most `room` labels sit along the axis. */
export function labelStep(total: number, room: number): number {
  return Math.max(1, Math.ceil(total / room));
}

const PAISA_PER_RUPEE = 100;
const THOUSAND = 1_000;
const LAKH = 100_000;
const CRORE = 10_000_000;

const trim = (value: number) => Number(value.toFixed(2)).toString();

/** Short rupee labels for an axis, in the units Nepal counts in: 850, 12K, 1.2L, 3Cr. */
export function compactRupees(paisa: number): string {
  const rupees = Math.round(paisa / PAISA_PER_RUPEE);
  if (rupees >= CRORE) return `${trim(rupees / CRORE)}Cr`;
  if (rupees >= LAKH) return `${trim(rupees / LAKH)}L`;
  if (rupees >= THOUSAND) return `${trim(rupees / THOUSAND)}K`;
  return rupees.toString();
}
