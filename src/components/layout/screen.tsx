import { ChevronLeft } from 'lucide-react-native';
import { useRouter, type Href } from 'expo-router';
import { use, type ReactNode } from 'react';
import { KeyboardAvoidingView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';
import { IconButton } from '@/components/ui/icon-button';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { BesideRail } from '@/hooks/use-content-width';
import { measure, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';

export interface ScreenProps {
  title: string;
  /** A second, quieter line under the title. */
  detail?: string;
  /** Where the arrow goes when there is no screen behind this one. */
  backTo?: Href;
  /** Buttons on the right of the title. */
  actions?: ReactNode;
  /** Stays in view under the content. */
  footer?: ReactNode;
  children: ReactNode;
}

/** What stands around a screen that is a tab in one place and a page in another. */
export type ScreenFrame = Pick<ScreenProps, 'backTo' | 'actions'>;

/** Every screen: a title bar, the content, and actions kept above the keyboard. */
export function Screen({ footer, children, ...bar }: ScreenProps) {
  const colors = useColors();
  const { left, right } = useSafeAreaInsets();
  // Beside the rail, the rail has already stepped clear of the camera.
  const paddingLeft = use(BesideRail) ? 0 : left;
  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.fill, { backgroundColor: colors.paper, paddingLeft, paddingRight: right }]}
    >
      <TitleBar {...bar} />
      <Stack style={styles.fill}>{children}</Stack>
      {footer}
    </KeyboardAvoidingView>
  );
}

function TitleBar({ title, detail, backTo, actions }: Omit<ScreenProps, 'children' | 'footer'>) {
  const t = useTranslations('app');
  const colors = useColors();
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const goBack = () => (router.canGoBack() || !backTo ? router.back() : router.replace(backTo));
  return (
    <Row
      gap={1}
      style={[
        styles.bar,
        { paddingTop: top, backgroundColor: colors.surface, borderColor: colors.line },
        backTo ? styles.withBack : styles.withoutBack,
      ]}
    >
      {backTo ? (
        <IconButton icon={ChevronLeft} label={t('back')} tone="ink" onPress={goBack} />
      ) : null}
      <Stack isGrowing style={styles.titles}>
        <Txt size="lg" weight="semibold" numberOfLines={1} accessibilityRole="header">
          {title}
        </Txt>
        {detail ? (
          <Txt size="sm" tone="inkMuted" numberOfLines={1}>
            {detail}
          </Txt>
        ) : null}
      </Stack>
      {actions}
    </Row>
  );
}

/** Buttons at the bottom of a screen, clear of the phone's own gesture bar. */
export function ScreenFooter({ children }: { children: ReactNode }) {
  const colors = useColors();
  const { bottom } = useSafeAreaInsets();
  return (
    <Stack
      style={[
        styles.footer,
        { backgroundColor: colors.surface, borderColor: colors.line },
        { paddingBottom: bottom + space(3) },
      ]}
    >
      <Stack gap={2} style={styles.footerBody}>
        {children}
      </Stack>
    </Stack>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  bar: { borderBottomWidth: 1, paddingRight: space(2) },
  withBack: { paddingLeft: space(1) },
  withoutBack: { paddingLeft: space(4) },
  titles: { minHeight: 58, justifyContent: 'center' },
  footerBody: { width: '100%', maxWidth: measure.page, alignSelf: 'center' },
  footer: { borderTopWidth: 1, paddingHorizontal: space(4), paddingTop: space(3) },
});
