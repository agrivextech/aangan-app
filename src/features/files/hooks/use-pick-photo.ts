import {
  launchCameraAsync,
  launchImageLibraryAsync,
  requestCameraPermissionsAsync,
  type ImagePickerAsset,
  type ImagePickerOptions,
} from 'expo-image-picker';
import { useTranslations } from 'use-intl';
import { toast } from '@/components/ui/toast-store';

const OPTIONS: ImagePickerOptions = { mediaTypes: ['images'], quality: 1 };

/** Opens the camera or the phone's photos and hands on what was picked. */
export function usePickPhoto(onPick: (photo: ImagePickerAsset) => void) {
  const t = useTranslations('files');
  const take = async () => {
    const { granted } = await requestCameraPermissionsAsync();
    if (!granted) return void toast.error(t('noCamera'));
    const { assets } = await launchCameraAsync(OPTIONS);
    if (assets?.[0]) onPick(assets[0]);
  };
  const choose = async () => {
    const { assets } = await launchImageLibraryAsync(OPTIONS);
    if (assets?.[0]) onPick(assets[0]);
  };
  return { take, choose };
}
