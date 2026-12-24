import { createContext, use } from 'react';
import { useWindowDimensions } from 'react-native';

export const RAIL_WIDTH = 88;
const TABLET_WIDTH = 900;
/** A phone on its side has little height to give to a bar along the bottom. */
const SHORT = 500;

/** So little height that filters should scroll away with the list. */
export function useIsShort(): boolean {
  return useWindowDimensions().height < SHORT;
}

/** The sections stand down the left side where that leaves more room for the work. */
export function useHasRail(): boolean {
  const { width, height } = useWindowDimensions();
  return width >= TABLET_WIDTH || (width > height && height < SHORT);
}

/** True for a screen drawn beside the rail. */
export const BesideRail = createContext(false);

/** The width a screen has to itself. */
export function useContentWidth(): number {
  const { width } = useWindowDimensions();
  return use(BesideRail) ? width - RAIL_WIDTH : width;
}

/** How many columns of at least this width fit. */
export function useColumnCount(minWidth: number): number {
  return Math.max(1, Math.floor(useContentWidth() / minWidth));
}
