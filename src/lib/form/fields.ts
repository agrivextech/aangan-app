import { z } from 'zod';

/** Optional text: empty is allowed. */
export const optionalText = (max: number) => z.string().trim().max(max, 'tooLong');

/** Empty optional text goes out as `undefined`, so the field stays unset. */
export const orUndefined = (value: string) => value || undefined;
