import { Fingerprint } from 'lucide-react-native';
import { useCallback, useEffect } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { measure, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { unlock } from '../lib/lock-state';
import { confirmOwner, hasPhoneLock } from '../lib/phone-lock';
import { SignOut } from './sign-out';

/** Asks at once; the button asks again after a cancel, and the password is the way round it. */
export function LockScreen() {
  const t = useTranslations('app.lock');
  const colors = useColors();
  const { top, bottom } = useSafeAreaInsets();
  const prompt = t('prompt');
  const ask = useCallback(async () => {
    const isOpen = await confirmOwner(prompt);
    // The phone's lock may have been removed since; then there is nothing left to ask for.
    if (isOpen || !(await hasPhoneLock())) unlock();
  }, [prompt]);
  useEffect(() => {
    void ask();
  }, [ask]);
  return (
    <ScrollView
      style={{ backgroundColor: colors.paper }}
      contentContainerStyle={[styles.page, { paddingTop: top, paddingBottom: bottom + space(4) }]}
    >
      <Stack gap={3} align="center" justify="center" style={styles.middle}>
        <Fingerprint size={56} color={colors.brand} />
        <Txt size="xl" weight="semibold" align="center" accessibilityRole="header">
          {t('title')}
        </Txt>
        <Txt tone="inkMuted" align="center">
          {t('hint')}
        </Txt>
      </Stack>
      <Stack gap={2}>
        <Button size="lg" label={t('open')} onPress={() => void ask()} />
        <SignOut label={t('password')} />
      </Stack>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    width: '100%',
    maxWidth: measure.controls,
    alignSelf: 'center',
    paddingHorizontal: space(6),
  },
  middle: { flex: 1, minHeight: 200 },
});
