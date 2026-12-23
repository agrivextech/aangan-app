import { Camera, Images, X } from 'lucide-react-native';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { IconButton } from '@/components/ui/icon-button';
import { MenuSheet } from '@/components/ui/menu-sheet';
import { Row } from '@/components/ui/stack';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { fileUrl } from '@/lib/api/config';
import { radius } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { useUploadPhoto } from '../api/use-upload-photo';
import { usePickPhoto } from '../hooks/use-pick-photo';

/** An uploaded photo: its id to save, its address to show. */
export interface Photo {
  id: string;
  url: string;
}

export interface PhotoListFieldProps {
  label: string;
  hint: string;
  max: number;
  value: Photo[];
  onChange: (photos: Photo[]) => void;
}

/** Photos taken or picked on this phone, uploaded at once. */
export function PhotoListField({ label, hint, max, value, onChange }: PhotoListFieldProps) {
  return (
    <Field label={label} hint={hint} isOptional>
      <Row gap={2} isWrapped>
        {value.map((photo, index) => (
          <Thumb
            key={photo.id}
            photo={photo}
            number={index + 1}
            onRemove={() => onChange(value.filter(({ id }) => id !== photo.id))}
          />
        ))}
        {value.length < max ? (
          <AddPhoto label={label} onAdd={(photo) => onChange([...value, photo])} />
        ) : null}
      </Row>
    </Field>
  );
}

function AddPhoto({ label, onAdd }: { label: string; onAdd: (photo: Photo) => void }) {
  const t = useTranslations('files');
  const [isOpen, setIsOpen] = useState(false);
  const upload = useUploadPhoto();
  const { onError } = useMutationFeedback();
  const { take, choose } = usePickPhoto((photo) =>
    upload.mutate(photo, { onSuccess: onAdd, onError }),
  );
  return (
    <>
      <Button
        variant="secondary"
        icon={Camera}
        label={t('add')}
        isLoading={upload.isPending}
        onPress={() => setIsOpen(true)}
      />
      <MenuSheet
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={label}
        actions={[
          { key: 'take', label: t('take'), icon: Camera, onPress: () => void take() },
          { key: 'choose', label: t('choose'), icon: Images, onPress: () => void choose() },
        ]}
      />
    </>
  );
}

interface ThumbProps {
  photo: Photo;
  number: number;
  onRemove: () => void;
}

function Thumb({ photo, number, onRemove }: ThumbProps) {
  const t = useTranslations('files');
  const colors = useColors();
  return (
    <View>
      <Image
        source={{ uri: fileUrl(photo.url) }}
        accessibilityLabel={t('photo', { number })}
        style={[styles.photo, { borderColor: colors.line }]}
      />
      <View style={[styles.remove, { backgroundColor: colors.surface }]}>
        <IconButton hasBorder icon={X} label={t('removePhoto', { number })} onPress={onRemove} />
      </View>
    </View>
  );
}

const SIZE = 104;

const styles = StyleSheet.create({
  photo: { width: SIZE, height: SIZE, borderWidth: 1, borderRadius: radius.sm },
  remove: { position: 'absolute', top: 4, right: 4, borderRadius: radius.sm },
});
