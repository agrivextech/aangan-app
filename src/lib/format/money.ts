const PAISA_PER_RUPEE = 100;
const CURRENCY_PREFIX = 'Rs';

const grouped = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const groupedWhole = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

export interface MoneyOptions {
  withPrefix?: boolean;
  whole?: boolean;
}

/** Formats integer paisa for display with Nepali (lakh) grouping: 12345650 -> "Rs 1,23,456.50". */
export function formatMoney(paisa: number, options: MoneyOptions = {}): string {
  const { withPrefix = true, whole = false } = options;
  const rupees = Math.abs(paisa) / PAISA_PER_RUPEE;
  const digits = whole ? groupedWhole.format(rupees) : grouped.format(rupees);
  const sign = paisa < 0 ? '−' : '';
  return withPrefix ? `${sign}${CURRENCY_PREFIX} ${digits}` : `${sign}${digits}`;
}
