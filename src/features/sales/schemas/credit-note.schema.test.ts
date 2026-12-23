import { describe, expect, it } from 'vitest';
import { creditNoteSchema, toCreditNote } from './credit-note.schema';

const lines = [
  { billItemId: 'a', max: 2, quantity: '0' },
  { billItemId: 'b', max: 1, quantity: '1' },
];

describe('creditNoteSchema', () => {
  it('cancels the whole bill with just a reason', () => {
    const parsed = creditNoteSchema.parse({ scope: 'whole', reason: 'Guest left', lines });
    expect(toCreditNote(parsed, 'c1')).toEqual({ clientId: 'c1', reason: 'Guest left' });
  });

  it('sends only the lines with a quantity', () => {
    const parsed = creditNoteSchema.parse({ scope: 'lines', reason: 'Cold food', lines });
    expect(toCreditNote(parsed, 'c1').items).toEqual([{ billItemId: 'b', quantity: 1 }]);
  });

  it('refuses more than was billed, or nothing at all', () => {
    const tooMany = creditNoteSchema.safeParse({
      scope: 'lines',
      reason: 'Cold food',
      lines: [{ billItemId: 'a', max: 2, quantity: '3' }],
    });
    expect(tooMany.error?.issues[0]?.message).toBe('tooHigh');
    const none = creditNoteSchema.safeParse({
      scope: 'lines',
      reason: 'Cold food',
      lines: [{ billItemId: 'a', max: 2, quantity: '0' }],
    });
    expect(none.error?.issues[0]?.message).toBe('atLeastOne');
  });

  it('needs a reason', () => {
    const parsed = creditNoteSchema.safeParse({ scope: 'whole', reason: ' ', lines });
    expect(parsed.error?.issues[0]?.message).toBe('creditReason');
  });
});
