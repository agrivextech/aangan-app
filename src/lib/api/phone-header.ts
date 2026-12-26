import { Platform } from 'react-native';
import { phoneAgent } from './phone-agent';

/** Names this phone and its app version to the API. A browser names itself. */
export const PHONE_HEADER: Record<string, string> =
  Platform.OS === 'android' ? { 'User-Agent': phoneAgent(Platform.constants) } : {};
