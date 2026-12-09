import 'server-only';

export function siteUrl() {
  const raw = process.env.SITE_URL || 'http://localhost:3000';
  return raw.replace(/\/$/, '');
}

export function mpConfigured() {
  return Boolean(process.env.MP_ACCESS_TOKEN);
}

export function whatsappLink(text: string) {
  const digits = (process.env.WHATSAPP_NUMBER || '5491127807890').replace(/\D/g, '');
  if (!digits) return '';
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function businessEmail() {
  return (process.env.BUSINESS_EMAIL || '').trim();
}
