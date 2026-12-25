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

describe('days the converter does not know', () => {
  it('leaves the Nepali date out instead of failing', () => {
    expect(formatBs('2036-12-26', 'en')).toBe('');
    expect(formatBs('1930-05-01', 'en')).toBe('');
    expect(bsSpan('2034-04-01', '2034-04-30', { locale: 'en', joiner: 'and' })).toBe('');
  });

  it('knows every day up to its last', () => {
    expect(formatBs('1943-04-14', 'en')).toBe('1 Baishakh 2000');
    expect(formatBs('2034-04-13', 'en')).not.toBe('');
  });
});
