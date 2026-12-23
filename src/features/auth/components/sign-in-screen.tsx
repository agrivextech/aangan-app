import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { ForgotSheet } from './forgot-sheet';
import { LanguagePick } from './language-pick';
import { SignInForm } from './sign-in-form';

/** The name on a band of brand colour, the form under it, and the language always in reach. */
export function SignInScreen() {
  const t = useTranslations('app');
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [isForgetting, setIsForgetting] = useState(false);
  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.fill, { backgroundColor: colors.surface }]}
    >
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.grow}>
        <Band />
        <Stack gap={6} style={[styles.form, { paddingBottom: insets.bottom + space(4) }]}>
          <Stack gap={1}>
            <Txt size="xl" weight="semibold" accessibilityRole="header">
              {t('signIn.title')}
            </Txt>
            <Txt tone="inkMuted">{t('signIn.hint')}</Txt>
          </Stack>
          <SignInForm />
          <Button
            variant="ghost"
            label={t('signIn.forgot')}
            onPress={() => setIsForgetting(true)}
          />
          <Stack style={styles.language}>
            <LanguagePick />
          </Stack>
        </Stack>
      </ScrollView>
      <ForgotSheet isOpen={isForgetting} onClose={() => setIsForgetting(false)} />
    </KeyboardAvoidingView>
  );
}

function Band() {
  const colors = useColors();
  const { top } = useSafeAreaInsets();
  return (
    <Stack
      justify="flex-end"
      style={[styles.band, { backgroundColor: colors.brand, paddingTop: top }]}
    >
      <Txt size="display" weight="semibold" tone="onBrand">
        Aangan
      </Txt>
    </Stack>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  grow: { flexGrow: 1 },
  band: { minHeight: 220, padding: space(6) },
  form: { flex: 1, width: '100%', maxWidth: 480, padding: space(6) },
  language: { width: 220, alignSelf: 'center', marginTop: 'auto' },
});
