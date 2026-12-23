/** The API wants a reason of at least three letters. */
const REASON_MIN = 3;

export const isReason = (value: string) => value.trim().length >= REASON_MIN;
