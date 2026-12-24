import type { ReactNode } from 'react';
import { RefreshControl, ScrollView } from 'react-native';
import { measure, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';

export interface ScrollBodyProps {
  children: ReactNode;
  gap?: number;
  /** Uses a tablet's whole width instead of keeping to a readable column. */
  isFull?: boolean;
  /** Pulling down loads the screen again. */
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

/** The scrolling middle of a screen. */
export function ScrollBody({
  children,
  gap = 4,
  isFull,
  onRefresh,
  isRefreshing = false,
}: ScrollBodyProps) {
  const colors = useColors();
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        width: '100%',
        maxWidth: isFull ? undefined : measure.page,
        alignSelf: 'center',
        padding: space(4),
        gap: space(gap),
      }}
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
