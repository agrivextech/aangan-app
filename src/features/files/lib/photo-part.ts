import { File } from 'expo-file-system';

/** The photo at this address, ready to go into a form. */
export const photoPart = async (uri: string): Promise<Blob> => new File(uri) as unknown as Blob;
