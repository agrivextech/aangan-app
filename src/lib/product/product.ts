import type { Locale } from '@/i18n/config';
import type { components } from '@/lib/api/schema';

/** What the product is called and looks like, as Aangan's team set it. */
export type Product = components['schemas']['ProductDto'];

/** Used until the server has answered once. */
export const BUILT_IN: Product = {
  nameEn: 'Aangan',
  nameNe: 'आँगन',
  logoUrl: null,
  colors: null,
  supportPhone: null,
  supportEmail: null,
  supportWhatsapp: null,
  siteDomain: null,
  tillUrl: null,
  legalPages: [],
};

export const productName = ({ nameEn, nameNe }: Product, locale: Locale) =>
  locale === 'ne' ? nameNe : nameEn;

const BUILT_IN_NAMES = /Aangan|आँगन/g;

/** The texts of a screen with the product's present name in them. */
export function renamed<Messages>(messages: Messages, product: Product, locale: Locale): Messages {
  const name = productName(product, locale);
  if (name === productName(BUILT_IN, locale)) return messages;
  return JSON.parse(JSON.stringify(messages).replace(BUILT_IN_NAMES, () => name)) as Messages;
}
