import Constants from 'expo-constants';

export interface PhoneModel {
  Brand?: string;
  Model?: string;
}

/** A header takes plain letters only, and the API reads the name between the brackets. */
const plain = (text: string) => text.replace(/[^\x20-\x7e]|[()]/g, '').trim();

/** "AanganApp/0.1.0 (samsung SM-A155F)" */
export function phoneAgent({ Brand = '', Model = '' }: PhoneModel = {}): string {
  const name = plain(`${Brand} ${Model}`) || 'Android';
  return `AanganApp/${Constants.expoConfig?.version ?? '0'} (${name})`;
}
