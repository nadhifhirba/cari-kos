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

export const rentShare = (price: number, pay: number) => (price / pay) * 100;

export const shareText = (share: number) => {
  const whole = Math.round(share);
  if ((whole === 30 || whole === 40) && Math.abs(share - whole) >= 0.05) return share.toFixed(1).replace('.', ',');
  return String(whole);
};

export const fitOf = (share: number): Fit => (share <= 30 ? 'ok' : share <= 40 ? 'tight' : 'heavy');

export const fitWord: Record<Fit, string> = {
  ok: 'masih aman',
  tight: 'mepet',
  heavy: 'berat'
};

export const formatMetre = (value: number) => value.toFixed(1).replace('.', ',');

const MONEY_UNITS: Record<string, number> = { rb: 1e3, ribu: 1e3, k: 1e3, jt: 1e6, juta: 1e6 };

const DIGIT_WORDS: Record<string, number> = {
  nol: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9,
  sepuluh: 10, sebelas: 11, seratus: 100
};
const MONEY_WORDS = [...Object.keys(DIGIT_WORDS), 'belas', 'puluh', 'ratus', 'ribu', 'seribu', 'juta', 'sejuta', 'setengah', 'rupiah'];

export const parseMoneyWords = (text: string): number | null => {
  const tokens = text.toLowerCase().replace(/rp\.?/g, ' ').split(/[\s-]+/).filter(Boolean);
  if (tokens.length === 0) return null;
  let total = 0;
  let group = 0;
  let last = 0;
  let half = false;
  let seen = false;
  for (const token of tokens) {
    if (token === 'rupiah') continue;
    const figure = token.match(/^\d+(?:[.,]\d+)?$/) ? Number(token.replace(',', '.')) : null;
    if (figure !== null) {
      group += figure;
      last = figure;
    } else if (token in DIGIT_WORDS) {
      group += DIGIT_WORDS[token];
      last = DIGIT_WORDS[token];
    } else if (token === 'belas') {
      group += 10;
      last += 10;
    } else if (token === 'puluh' || token === 'ratus') {
      const times = token === 'puluh' ? 10 : 100;
      group += last * (times - 1);
      last *= times;
    } else if (token === 'setengah') {
      half = true;
    } else if (token === 'seribu' || token === 'sejuta') {
      total += token === 'seribu' ? 1e3 : 1e6;
    } else if (token === 'ribu' || token === 'juta') {
      const unit = token === 'ribu' ? 1e3 : 1e6;
      const base = group === 0 && !half ? 1 : group;
      total += (base + (half ? 0.5 : 0)) * unit;
      group = 0;
      last = 0;
      half = false;
    } else {
      return null;
    }
    seen = true;
  }
  if (!seen || half) return null;
  return Math.round(total + group);
};

export const isHalfTypedWords = (text: string) => {
  const tokens = text.toLowerCase().replace(/rp\.?/g, ' ').split(/[\s-]+/).filter(Boolean);
  if (tokens.length === 0) return false;
  const head = tokens.slice(0, -1);
  const tail = tokens[tokens.length - 1];
  const known = (token: string) => /^\d+(?:[.,]\d+)?$/.test(token) || MONEY_WORDS.includes(token);
  return head.every(known) && (known(tail) || MONEY_WORDS.some((word) => word.startsWith(tail)));
};

export const parseMoney = (text: string): number | null => {
  const clean = text.toLowerCase().replace(/rp/g, '').replace(/\s+/g, '');
  if (clean === '') return null;
  const match = clean.match(/^(\d+(?:[.,]\d+)*)(rb|ribu|k|jt|juta)?$/);
  if (!match) return parseMoneyWords(text);
  const [, figure, unit] = match;
  if (!unit) return Number(figure.replace(/\D/g, ''));
  const parts = figure.split(/[.,]/);
  const last = parts[parts.length - 1];
  const decimal = parts.length === 2 && last.length <= 2;
  const amount = decimal ? Number(`${parts[0]}.${last}`) : Number(parts.join(''));
  return Math.round(amount * MONEY_UNITS[unit]);
};

export const hasMoneyWords = (text: string) => /[a-z,]/i.test(text.replace(/rp/i, ''));
