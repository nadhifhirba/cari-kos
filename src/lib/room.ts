function seedNumber(seed: string, salt: number) {
  let total = salt;
  for (let i = 0; i < seed.length; i += 1) total += seed.charCodeAt(i) * (i + 3);
  return total;
}

const ROOM_METRES: Record<string, [number, number]> = {
  k1: [3.5, 3.0],
  k2: [4.5, 3.3],
  k3: [4.0, 3.0],
  k4: [3.0, 3.0],
  k5: [4.6, 3.3],
  k6: [3.0, 2.5],
  k7: [3.5, 2.7],
  k8: [3.6, 3.3],
  k9: [3.0, 2.5],
  k10: [4.0, 3.3]
};

function roomPx(kode: string, variant: number) {
  const base = seedNumber(kode, variant * 17);
  const known = ROOM_METRES[kode];
  if (known) return { base, width: Math.round(known[0] * 56), depth: Math.round(known[1] * 56) };
  return { base, width: 200 + (base % 5) * 14, depth: 150 + (base % 4) * 12 };
}

export function roomSize(kode: string, variant = 0) {
  const { width, depth } = roomPx(kode, variant);
  const w = Math.round((width / 56) * 10) / 10;
  const d = Math.round((depth / 56) * 10) / 10;
  return { w, d, area: Math.round(w * d * 10) / 10 };
}
