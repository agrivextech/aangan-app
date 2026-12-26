import { supportWays } from './support-ways';

it('offers only what is set up, with the country code for WhatsApp', () => {
  expect(
    supportWays({ supportPhone: null, supportWhatsapp: '98510 12345', supportEmail: null }),
  ).toEqual([{ way: 'whatsapp', text: '98510 12345', url: 'https://wa.me/9779851012345' }]);
});
