/** Spacing in steps of 4, so gaps line up from screen to screen. */
export const space = (steps: number) => steps * 4;

export const radius = { sm: 4, md: 6, lg: 10 } as const;

/** The widest a form or a row of controls gets before it is hard to read across. */
export const measure = { page: 720, controls: 560 } as const;

export const type = {
  xs: { fontSize: 12, lineHeight: 16 },
  sm: { fontSize: 13, lineHeight: 18 },
  base: { fontSize: 15, lineHeight: 22 },
  md: { fontSize: 17, lineHeight: 24 },
  lg: { fontSize: 20, lineHeight: 28 },
  xl: { fontSize: 24, lineHeight: 32 },
  display: { fontSize: 34, lineHeight: 42 },
} as const;

/** One family covers Latin and Devanagari, so both languages look alike. */
export const font = {
  regular: 'AnekDevanagari_400Regular',
  medium: 'AnekDevanagari_500Medium',
  semibold: 'AnekDevanagari_600SemiBold',
} as const;

/** Heights a thumb can hit; small controls get extra touch area around them. */
export const control = { sm: 36, md: 46, lg: 54 } as const;

export type TypeSize = keyof typeof type;
export type FontWeight = keyof typeof font;
export type ControlSize = keyof typeof control;
