type RoomDrawingProps = {
  kode: string;
  variant?: number;
  label?: string;
  facilities?: string[];
};

export const hasOutsideBath = (facilities: string[] = []) =>
  facilities.some((item) => item.toLowerCase().includes('kamar mandi luar'));

function seedNumber(seed: string, salt: number) {
  let total = salt;
  for (let i = 0; i < seed.length; i += 1) total += seed.charCodeAt(i) * (i + 3);
  return total;
}

const metres = (value: number) => (value / 56).toFixed(1).replace('.', ',');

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

export default function RoomDrawing({ kode, variant = 0, label, facilities }: RoomDrawingProps) {
  const { base, width, depth } = roomPx(kode, variant);
  const x0 = 56;
  const y0 = 44;
  const doorWidth = 34;

  const doorSide = base % 3;
  const bedCorner = doorSide === 1 ? 1 : 0;
  const bedAtTop = (base >> 3) % 2 === 0;
  const bathSize = 64 + (base % 3) * 4;
  const bathRight = doorSide === 1;

  const bedW = 54 + (base % 3) * 6;
  const bedH = 70 + (base % 4) * 4;
  const bedX = bedCorner === 0 ? x0 + 10 : x0 + width - bedW - 10;
  const bedY = bedAtTop ? y0 + 10 : y0 + depth - bedH - 10;

  const bathX = bathRight ? x0 + width - bathSize : x0;
  const bathY = bedAtTop ? y0 + depth - bathSize : y0;

  const bathOutside = hasOutsideBath(facilities);
  const outSize = Math.min(64, 360 - (x0 + width) - 14);
  const outX = x0 + width + 10;
  const outY = doorSide === 2 ? y0 : y0 + depth - outSize;

  let door: { line: number[]; arc: string; leaf: number[] };
  if (doorSide === 0) {
    const ax = x0 + width - doorWidth - 12;
    const ay = y0 + depth;
    door = {
      line: [ax, ay, ax + doorWidth, ay],
      arc: `M${ax} ${ay} A${doorWidth} ${doorWidth} 0 0 1 ${ax + doorWidth} ${ay - doorWidth}`,
      leaf: [ax + doorWidth, ay, ax + doorWidth, ay - doorWidth],
    };
  } else if (doorSide === 1) {
    const ax = x0 + 14;
    const ay = y0 + depth;
    door = {
      line: [ax, ay, ax + doorWidth, ay],
      arc: `M${ax + doorWidth} ${ay} A${doorWidth} ${doorWidth} 0 0 0 ${ax} ${ay - doorWidth}`,
      leaf: [ax, ay, ax, ay - doorWidth],
    };
  } else {
    const ax = x0 + width;
    const ay = y0 + depth / 2 - doorWidth / 2;
    door = {
      line: [ax, ay, ax, ay + doorWidth],
      arc: `M${ax} ${ay + doorWidth} A${doorWidth} ${doorWidth} 0 0 0 ${ax - doorWidth} ${ay}`,
      leaf: [ax, ay, ax - doorWidth, ay],
    };
  }

  const winLength = 54;
  const bathAtTop = !bedAtTop;
  const winOnTop = !bathAtTop;
  const winStart = bedCorner === 0 ? bedW + 36 : 24;
  const sideWindowRight = bathAtTop && !bathRight;
  const sideWindowLength = 36;

  return (
    <svg className="room-dwg" viewBox="0 0 360 240" role="img" aria-label={label ?? 'Denah kamar dengan ukuran'}>
      <rect className="dwg-wall" x={x0} y={y0} width={width} height={depth} />

      {bathOutside ? (
        <g className="dwg-furniture dwg-outside">
          <rect x={outX} y={outY} width={outSize} height={outSize} />
          <text x={outX + outSize / 2} y={outY + outSize / 2 - 3} textAnchor="middle" className="dwg-tag">
            K. mandi
          </text>
          <text x={outX + outSize / 2} y={outY + outSize / 2 + 13} textAnchor="middle" className="dwg-tag">
            luar
          </text>
        </g>
      ) : (
        <g className="dwg-furniture">
          <rect x={bathX} y={bathY} width={bathSize} height={bathSize} />
          <text x={bathX + bathSize / 2} y={bathY + bathSize / 2 + 4} textAnchor="middle" className="dwg-tag">
            K. mandi
          </text>
        </g>
      )}

      {winOnTop ? (
        <g>
          <line className="dwg-glass" x1={x0 + winStart} y1={y0} x2={x0 + winStart + winLength} y2={y0} />
          <text x={x0 + winStart + winLength / 2} y={y0 + 18} textAnchor="middle" className="dwg-tag">
            jendela
          </text>
        </g>
      ) : (
        <g>
          <line
            className="dwg-glass"
            x1={sideWindowRight ? x0 + width : x0}
            y1={y0 + 6}
            x2={sideWindowRight ? x0 + width : x0}
            y2={y0 + 6 + sideWindowLength}
          />
          <text
            x={sideWindowRight ? x0 + width - 8 : x0 + 8}
            y={y0 + 6 + sideWindowLength + 16}
            textAnchor={sideWindowRight ? 'end' : 'start'}
            className="dwg-tag"
          >
            jendela
          </text>
        </g>
      )}

      <g>
        <line className="dwg-gap" x1={door.line[0]} y1={door.line[1]} x2={door.line[2]} y2={door.line[3]} />
        <path className="dwg-door" d={door.arc} />
        <line className="dwg-door" x1={door.leaf[0]} y1={door.leaf[1]} x2={door.leaf[2]} y2={door.leaf[3]} />
      </g>

      <g className="dwg-furniture">
        <rect x={bedX} y={bedY} width={bedW} height={bedH} />
        <rect x={bedX + 6} y={bedAtTop ? bedY + 6 : bedY + bedH - 22} width={bedW - 12} height={16} />
        <text x={bedX + bedW / 2} y={bedAtTop ? bedY + bedH / 2 + 8 : bedY + bedH / 2 - 4} textAnchor="middle" className="dwg-tag">
          kasur
        </text>
      </g>

      <g className="dwg-dim">
        <line x1={x0} y1={y0 - 20} x2={x0 + width} y2={y0 - 20} />
        <line x1={x0} y1={y0 - 25} x2={x0} y2={y0 - 15} />
        <line x1={x0 + width} y1={y0 - 25} x2={x0 + width} y2={y0 - 15} />
        <text x={x0 + width / 2} y={y0 - 26} textAnchor="middle" className="dwg-text">
          {metres(width)} m
        </text>
      </g>

      <g className="dwg-dim">
        <line x1={x0 - 20} y1={y0} x2={x0 - 20} y2={y0 + depth} />
        <line x1={x0 - 25} y1={y0} x2={x0 - 15} y2={y0} />
        <line x1={x0 - 25} y1={y0 + depth} x2={x0 - 15} y2={y0 + depth} />
        <text
          x={x0 - 26}
          y={y0 + depth / 2}
          textAnchor="middle"
          className="dwg-text"
          transform={`rotate(-90 ${x0 - 26} ${y0 + depth / 2})`}
        >
          {metres(depth)} m
        </text>
      </g>
    </svg>
  );
}
