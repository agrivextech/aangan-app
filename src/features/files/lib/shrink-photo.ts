import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import type { ImagePickerAsset } from 'expo-image-picker';
import { fitWithin } from './fit-within';

const QUALITY = 0.85;

/** A phone photo can be over the upload limit and slow on mobile data, so it goes out smaller. */
export async function shrinkPhoto({ uri, width, height }: ImagePickerAsset): Promise<string> {
  const image = await ImageManipulator.manipulate(uri)
    .resize(fitWithin(width, height))
    .renderAsync();
  const saved = await image.saveAsync({ compress: QUALITY, format: SaveFormat.JPEG });
  return saved.uri;
}
