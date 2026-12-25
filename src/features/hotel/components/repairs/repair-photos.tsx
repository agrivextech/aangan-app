import { useState } from 'react';
import { Image, Pressable, StyleSheet } from 'react-native';
import { useTranslations } from 'use-intl';
import { Sheet } from '@/components/ui/sheet';
import { Row } from '@/components/ui/stack';
import { usePhotoUrl } from '@/features/files';
import { radius } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';

/** So whoever fixes it brings the right tools. */
export function RepairPhotos({ ids }: { ids: string[] }) {
  if (!ids.length) return null;
  return (
    <Row gap={2} isWrapped>
      {ids.map((id, index) => (
        <RepairPhoto key={id} id={id} number={index + 1} />
      ))}
    </Row>
  );
}

function RepairPhoto({ id, number }: { id: string; number: number }) {
  const t = useTranslations('files');
  const colors = useColors();
  const { data: uri } = usePhotoUrl(id);
  const [isLarge, setIsLarge] = useState(false);
  const label = t('photo', { number });
  return (
    <>
      <Pressable
        accessibilityRole="imagebutton"
        accessibilityLabel={label}
        onPress={() => setIsLarge(true)}
      >
        <Image
          source={{ uri }}
          style={[styles.thumb, { borderColor: colors.line, backgroundColor: colors.sunken }]}
        />
      </Pressable>
      <Sheet isOpen={isLarge} onClose={() => setIsLarge(false)} title={label}>
        <Image source={{ uri }} resizeMode="contain" style={styles.large} />
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  thumb: { width: 72, height: 72, borderWidth: 1, borderRadius: radius.sm },
  large: { width: '100%', aspectRatio: 1 },
});
