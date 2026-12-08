export const PHONE = '+218944924502';
export const PHONE_DISPLAY = '+218 94 492 4502';
export const SITE_URL = 'https://haoma.ly/';

export const whatsappUrl = (message) =>
  `https://wa.me/${PHONE.replace('+', '')}?text=${encodeURIComponent(message)}`;

export const messages = {
  general: {
    ar: 'مرحباً HAOMA، أرغب في الاستفسار عن خدماتكم.',
    en: 'Hello HAOMA, I would like to learn more about your services.'
  },
  one: {
    ar: 'مرحباً HAOMA، أرغب في مناقشة احتياجي لمنصة إدارة الجملة والتوزيع.',
    en: 'Hello HAOMA, I would like to discuss my wholesale and distribution software needs.'
  }
};
