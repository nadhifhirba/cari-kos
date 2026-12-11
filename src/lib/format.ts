const NBSP = '\u00a0';

export const formatCurrency = (value: number) =>
  `Rp${NBSP}${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(value)}`;

export const formatDistance = (value: number) => `${value.toFixed(1).replace('.', ',')}${NBSP}km`;

export const formatRating = (value: number) => value.toFixed(1).replace('.', ',');

export const pricePerYear = (value: number) => value * 12;

export const waLink = (phone: string, name: string) =>
  `https://wa.me/62${phone.replace(/^0/, '').replace(/\D/g, '')}?text=${encodeURIComponent(
    `Halo, saya tertarik dengan ${name}. Masih tersedia?`
  )}`;

export const formatShort = (value: number) =>
  `Rp${NBSP}${(value / 1000000).toFixed(2).replace(/0$/, '').replace('.', ',')}${NBSP}jt`;

export const roomNumber = (index: number) => String(index + 1).padStart(2, '0');

export const roomPhoto = (index: number) => `/photos/kos-${(index % 3) + 1}.webp`;
