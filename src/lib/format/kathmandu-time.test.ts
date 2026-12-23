import { addDays, fromKathmandu, kathmanduToday, toKathmandu } from './kathmandu-time';

describe('Kathmandu time', () => {
  it('reads an instant as Kathmandu wall time, across midnight', () => {
    expect(toKathmandu('2026-12-24T13:30:00.000Z')).toEqual({ date: '2026-12-24', time: '19:15' });
    expect(toKathmandu('2026-12-24T18:20:00.000Z')).toEqual({ date: '2026-12-25', time: '00:05' });
  });

  it('turns wall time back into the same instant', () => {
    expect(fromKathmandu({ date: '2026-12-25', time: '00:05' })).toBe('2026-12-24T18:20:00.000Z');
  });

  it('knows the Kathmandu date while UTC is still on yesterday', () => {
    expect(kathmanduToday(new Date('2026-12-31T19:00:00.000Z'))).toBe('2027-01-01');
  });

  it('steps days across months and years', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
});
