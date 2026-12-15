const NBSP = '\u00a0';

export const formatCurrency = (value: number) =>
  `Rp${NBSP}${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(value)}`;

export const formatDistance = (value: number) => `${value.toFixed(1).replace('.', ',')}${NBSP}km`;

export const formatRating = (value: number) =>
  new Intl.NumberFormat('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(
    Math.floor(value * 10 + 1e-6) / 10
  );

export const pricePerYear = (value: number) => value * 12;

export const waLink = (phone: string, name: string) =>
  `https://wa.me/62${phone.replace(/^0/, '').replace(/\D/g, '')}?text=${encodeURIComponent(
    `Halo, saya tertarik dengan ${name}. Masih tersedia?`
  )}`;

export const formatShort = (value: number) =>
  `Rp${NBSP}${(value / 1000000).toFixed(2).replace(/0$/, '').replace('.', ',')}${NBSP}jt`;

export const formatWords = (value: number) => {
  const digits = (n: number) => new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(n);
  return value >= 1e6 ? `${digits(value / 1e6)}${NBSP}juta` : `${digits(value / 1e3)}${NBSP}ribu`;
};

export const roomNumber = (index: number) => String(index + 1).padStart(2, '0');

export const roomPhoto = (index: number) => `/photos/kos-${index % 2 === 0 ? 1 : 3}.webp`;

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

const MONEY_UNITS: Record<string, number> = { rb: 1e3, ribu: 1e3, k: 1e3, jt: 1e6, juta: 1e6 };

export const parseMoney = (text: string): number | null => {
  const clean = text.toLowerCase().replace(/rp/g, '').replace(/\s+/g, '');
  if (clean === '') return null;
  const match = clean.match(/^(\d+(?:[.,]\d+)*)(rb|ribu|k|jt|juta)?$/);
  if (!match) return null;
  const [, figure, unit] = match;
  if (!unit) return Number(figure.replace(/\D/g, ''));
  const parts = figure.split(/[.,]/);
  const last = parts[parts.length - 1];
  const decimal = parts.length === 2 && last.length <= 2;
  const amount = decimal ? Number(`${parts[0]}.${last}`) : Number(parts.join(''));
  return Math.round(amount * MONEY_UNITS[unit]);
};

export const hasMoneyWords = (text: string) => /[a-z,]/i.test(text.replace(/rp/i, ''));
