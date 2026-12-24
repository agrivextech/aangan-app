import type { ErrorBoundaryProps } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { LanguageProvider } from '@/components/providers/language-provider';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { reportProblem } from '@/lib/problems/report';
import { useColors } from '@/theme/use-colors';

/** In place of a screen that crashed. It can stand above the providers, so it brings its own. */
export function CrashScreen({ error, retry }: ErrorBoundaryProps) {
  const colors = useColors();
  useEffect(() => reportProblem(error), [error]);
  return (
    <LanguageProvider>
      <View style={[styles.fill, { backgroundColor: colors.paper }]}>
        <Message onRetry={() => void retry()} />
      </View>
    </LanguageProvider>
  );
}

function Message({ onRetry }: { onRetry: () => void }) {
  const t = useTranslations('app.crash');
  return (
    <EmptyState
      title={t('title')}
      description={t('description')}
      action={<Button label={t('retry')} onPress={onRetry} />}
    />
  );
}

const styles = StyleSheet.create({ fill: { flex: 1, justifyContent: 'center' } });
