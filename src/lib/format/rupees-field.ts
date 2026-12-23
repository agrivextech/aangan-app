import { z } from 'zod';
import { parseRupees } from './money-input';

/** A rupee text field that must parse to paisa between 0 and `maxPaisa`. */
export function rupeesField(maxPaisa: number) {
  return z
    .string()
    .trim()
    .min(1, 'required')
    .refine((value) => parseRupees(value) !== null, 'money')
    .refine((value) => (parseRupees(value) ?? 0) <= maxPaisa, 'tooHigh');
}
