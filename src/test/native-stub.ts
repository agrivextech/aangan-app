/** Stands in for phone-only packages in tests, which only run plain logic. */
export const StyleSheet = { create: <T>(styles: T): T => styles, hairlineWidth: 1 };
export const Platform = { OS: 'android', select: <T>(choice: { default?: T }) => choice.default };
export const randomUUID = () => crypto.randomUUID();

const emitter = { addEventListener: () => () => undefined };
export const AppState = emitter;
export default emitter;

export const requireOptionalNativeModule = () => null;
