import { describe, expect, it } from 'vitest';
import { bsOf, bsSpan, formatBs } from './bikram-sambat';

describe('Bikram Sambat', () => {
  it('converts a day', () => {
    expect(bsOf('2026-12-19')).toEqual({ year: 2083, month: 9, day: 4 });
    expect(formatBs('2026-12-19', 'en')).toBe('4 Poush 2083');
    expect(formatBs('2026-12-19', 'ne')).toBe('4 पुस 2083');
  });

  it('names the months a grid touches', () => {
    expect(bsSpan('2026-11-29', '2027-01-09', { locale: 'en', joiner: 'and' })).toBe(
      'Mangsir and Poush 2083',
    );
    expect(bsSpan('2026-12-17', '2026-12-19', { locale: 'en', joiner: 'and' })).toBe('Poush 2083');
  });
});
