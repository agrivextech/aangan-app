import { X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { IconButton } from './icon-button';
import { Row, Stack } from './stack';
import { Toasts } from './toaster';
import { Txt } from './txt';

export interface SheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  /** Buttons that stay in view under the content. */
  footer?: ReactNode;
  children?: ReactNode;
}

/** A panel that rises from the bottom, within reach of a thumb. Back and the backdrop close it. */
export function Sheet({ isOpen, onClose, title, description, footer, children }: SheetProps) {
  const t = useTranslations('common');
  const colors = useColors();
  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView behavior="padding" style={styles.frame}>
        <Pressable
          accessibilityLabel={t('close')}
          onPress={onClose}
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]}
        />
        <View
          accessibilityViewIsModal
          style={[styles.sheet, { backgroundColor: colors.surface, borderColor: colors.line }]}
        >
          <SheetHeader title={title} description={description} onClose={onClose} />
          <ScrollView
            style={styles.scroller}
            contentContainerStyle={styles.body}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
          <SheetFooter>{footer}</SheetFooter>
        </View>
        <Toasts />
      </KeyboardAvoidingView>
    </Modal>
  );
}

function SheetHeader({ title, description, onClose }: Omit<SheetProps, 'isOpen'>) {
  const t = useTranslations('common');
  return (
    <Row gap={2} align="flex-start" style={styles.header}>
      <Stack isGrowing gap={0.5} style={styles.titles}>
        <Txt size="lg" weight="semibold" accessibilityRole="header">
          {title}
        </Txt>
        {description ? <Txt tone="inkMuted">{description}</Txt> : null}
      </Stack>
      <IconButton icon={X} label={t('close')} onPress={onClose} />
    </Row>
  );
}

function SheetFooter({ children }: { children?: ReactNode }) {
  const colors = useColors();
  const { bottom } = useSafeAreaInsets();
  return (
    <Row
      gap={2}
      style={[
        styles.footer,
        { borderColor: children ? colors.line : 'transparent' },
        { paddingBottom: bottom + space(3) },
      ]}
    >
      {children}
    </Row>
  );
}

const styles = StyleSheet.create({
  frame: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    maxHeight: '88%',
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderTopWidth: 1,
  },
  header: { paddingLeft: space(4), paddingRight: space(2), paddingTop: space(2) },
  titles: { paddingVertical: space(2) },
  scroller: { flexGrow: 0, flexShrink: 1 },
  body: { gap: space(4), paddingHorizontal: space(4), paddingVertical: space(2) },
  footer: { borderTopWidth: 1, paddingHorizontal: space(4), paddingTop: space(3) },
});
