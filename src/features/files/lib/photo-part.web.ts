/** The photo at this address, ready to go into a form. */
export const photoPart = async (uri: string): Promise<Blob> => (await fetch(uri)).blob();
