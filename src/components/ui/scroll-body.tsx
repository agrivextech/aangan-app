import type { ReactNode } from 'react';
import { RefreshControl, ScrollView } from 'react-native';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';

export interface ScrollBodyProps {
  children: ReactNode;
  gap?: number;
  /** Pulling down loads the screen again. */
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

/** The scrolling middle of a screen. */
export function ScrollBody({
  children,
  gap = 4,
  onRefresh,
  isRefreshing = false,
}: ScrollBodyProps) {
  const colors = useColors();
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: space(4), gap: space(gap) }}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={[colors.brand]}
            progressBackgroundColor={colors.surface}
          />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  );
}
