import { describe, expect, it } from 'vitest';
import { piecesOf, totalOf } from './denominations';

describe('totalOf', () => {
  it('adds up each note times its count, in paisa', () => {
    expect(totalOf({ 1000: '3', 100: '7', 5: '2', 1: '4' })).toBe(371_400);
  });

  it('is zero for an empty drawer', () => {
    expect(totalOf({})).toBe(0);
  });
});

describe('piecesOf', () => {
  it('ignores blanks, fractions and negatives', () => {
    expect(piecesOf('')).toBe(0);
    expect(piecesOf('1.5')).toBe(0);
    expect(piecesOf('-2')).toBe(0);
    expect(piecesOf(' 12 ')).toBe(12);
  });
});
