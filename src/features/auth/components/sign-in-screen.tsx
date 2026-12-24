import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useHasRail } from '@/hooks/use-content-width';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { ForgotSheet } from './forgot-sheet';
import { LanguagePick } from './language-pick';
import { SignInForm } from './sign-in-form';

/** The name on a band of brand colour with the form under it, or beside it on a wide screen. */
export function SignInScreen() {
  const colors = useColors();
  const isWide = useHasRail();
  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.fill, isWide && styles.sides, { backgroundColor: colors.surface }]}
    >
      {isWide ? <Band isBeside /> : null}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        style={styles.fill}
        contentContainerStyle={[styles.grow, isWide && styles.middle]}
      >
        {isWide ? null : <Band />}
        <FormSide isBeside={isWide} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function FormSide({ isBeside }: { isBeside: boolean }) {
  const t = useTranslations('app');
  const { bottom } = useSafeAreaInsets();
  const [isForgetting, setIsForgetting] = useState(false);
  return (
    <Stack
      gap={6}
      style={[styles.form, isBeside && styles.formBeside, { paddingBottom: bottom + space(4) }]}
    >
      <Stack gap={1}>
        <Txt size="xl" weight="semibold" accessibilityRole="header">
          {t('signIn.title')}
        </Txt>
        <Txt tone="inkMuted">{t('signIn.hint')}</Txt>
      </Stack>
      <SignInForm />
      <Button variant="ghost" label={t('signIn.forgot')} onPress={() => setIsForgetting(true)} />
      <Stack style={styles.language}>
        <LanguagePick />
      </Stack>
      <ForgotSheet isOpen={isForgetting} onClose={() => setIsForgetting(false)} />
    </Stack>
  );
}

function Band({ isBeside = false }) {
  const colors = useColors();
  const { top } = useSafeAreaInsets();
  return (
    <Stack
      justify="flex-end"
      style={[
        styles.band,
        isBeside && styles.fill,
        { backgroundColor: colors.brand, paddingTop: top },
      ]}
    >
      <Txt size="display" weight="semibold" tone="onBrand">
        Aangan
      </Txt>
    </Stack>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  sides: { flexDirection: 'row' },
  grow: { flexGrow: 1 },
  middle: { justifyContent: 'center' },
  band: { minHeight: 220, padding: space(6) },
  form: { flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center', padding: space(6) },
  formBeside: { flexGrow: 0, flexShrink: 0, flexBasis: 'auto' },
  language: { width: 220, alignSelf: 'center', marginTop: 'auto' },
});
