const NBSP = '\u00a0';

export const formatCurrency = (value: number) =>
  `Rp${NBSP}${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(value)}`;

export const formatDistance = (value: number) => `${value.toFixed(1).replace('.', ',')}${NBSP}km`;

export const formatRating = (value: number) =>
  new Intl.NumberFormat('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 2 }).format(value);

export const pricePerYear = (value: number) => value * 12;

export const waLink = (phone: string, name: string) =>
  `https://wa.me/62${phone.replace(/^0/, '').replace(/\D/g, '')}?text=${encodeURIComponent(
    `Halo, saya tertarik dengan ${name}. Masih tersedia?`
  )}`;

export const formatShort = (value: number) =>
  `Rp${NBSP}${(value / 1000000).toFixed(2).replace(/0$/, '').replace('.', ',')}${NBSP}jt`;

export const roomNumber = (index: number) => String(index + 1).padStart(2, '0');

export const roomPhoto = (index: number) => `/photos/kos-${(index % 3) + 1}.webp`;

export const groupDigits = (raw: string) => {
  const digits = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 12);
  return digits ? new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(digits)) : '';
};

export const readDigits = (text: string) => Number(text.replace(/\D/g, ''));

export type Fit = 'ok' | 'tight' | 'heavy';

export const rentShare = (price: number, pay: number) => Math.round((price / pay) * 100);

export const fitOf = (share: number): Fit => (share <= 30 ? 'ok' : share <= 40 ? 'tight' : 'heavy');

export const fitWord: Record<Fit, string> = {
  ok: 'masih aman',
  tight: 'mepet',
  heavy: 'berat'
};

export const formatMetre = (value: number) => value.toFixed(1).replace('.', ',');
