import { useMutation } from '@tanstack/react-query';
import type { ImagePickerAsset } from 'expo-image-picker';
import { api, sendForm } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { photoPart } from '../lib/photo-part';
import { shrinkPhoto } from '../lib/shrink-photo';

export function useUploadPhoto() {
  return useMutation({
    mutationFn: async (picked: ImagePickerAsset) => {
      const form = new FormData();
      form.append('file', await photoPart(await shrinkPhoto(picked)), 'photo.jpg');
      return unwrap(await api.POST('/v1/files', { body: { file: '' }, fetch: sendForm(form) }));
    },
  });
}
