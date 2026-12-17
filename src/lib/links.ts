import { SITE } from '../site.config.mjs';

const HEALTH_CHECK = `Hi Abdullah,

I'd like a free 15-minute health check.

What we run (hosting, app stack):
What is worrying us:
Times that suit me (with time zone):
`;

export const bookingHref = SITE.bookingUrl || '/contact/';

export const mailto = (subject: string, body = '') =>
  `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`;

export const healthCheckMail = mailto('Free 15-minute health check', HEALTH_CHECK);

export const whatsapp = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(
  'Hi Abdullah, I found your website and would like to discuss a DevOps project.',
)}`;
