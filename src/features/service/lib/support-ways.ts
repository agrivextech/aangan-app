import type { Product } from '@/lib/product/product';

const digits = (phone: string) => phone.replace(/\D/g, '');
/** WhatsApp wants the country in front; ten digits are a mobile number of Nepal. */
const forWhatsapp = (phone: string) =>
  digits(phone).length === 10 ? `977${digits(phone)}` : digits(phone);

type Contacts = Pick<Product, 'supportPhone' | 'supportWhatsapp' | 'supportEmail'>;

/** The ways to reach the team that are set up, with the address each opens. */
export function supportWays({ supportPhone, supportWhatsapp, supportEmail }: Contacts) {
  return [
    ...(supportPhone
      ? [{ way: 'phone' as const, text: supportPhone, url: `tel:${supportPhone}` }]
      : []),
    ...(supportWhatsapp
      ? [
          {
            way: 'whatsapp' as const,
            text: supportWhatsapp,
            url: `https://wa.me/${forWhatsapp(supportWhatsapp)}`,
          },
        ]
      : []),
    ...(supportEmail
      ? [{ way: 'email' as const, text: supportEmail, url: `mailto:${supportEmail}` }]
      : []),
  ];
}
