const PAISA_PER_RUPEE = 100;
const RUPEES_PATTERN = /^\d{1,9}(\.\d{1,2})?$/;

/** Reads what a person typed in rupees ("150", "150.5", "1,250.00") as integer paisa. */
export function parseRupees(input: string): number | null {
  const cleaned = input.replace(/,/g, '').trim();
  if (!RUPEES_PATTERN.test(cleaned)) return null;
  const [whole = '0', fraction = ''] = cleaned.split('.');
  return Number(whole) * PAISA_PER_RUPEE + Number(fraction.padEnd(2, '0'));
}

/** Paisa back into an editable rupee string, without grouping: 15050 -> "150.50", 15000 -> "150". */
export function toRupeesInput(paisa: number): string {
  const whole = Math.floor(paisa / PAISA_PER_RUPEE);
  const fraction = paisa % PAISA_PER_RUPEE;
  return fraction === 0 ? String(whole) : `${whole}.${String(fraction).padStart(2, '0')}`;
}
