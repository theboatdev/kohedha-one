import { whatsappUrl } from '@kohedha-one/shared/whatsapp';

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL;
const WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '').replace(/\D/g, '');

/** Null when no number is set, so the button is left out. */
export const waLink = (text: string) => whatsappUrl(WHATSAPP, text);

export const whatsappDisplay = WHATSAPP.replace(/^94(\d{2})(\d{3})(\d{4})$/, '94 $1 $2 $3').replace(
  /^/,
  '+',
);
