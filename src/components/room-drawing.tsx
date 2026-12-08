type RoomDrawingProps = {
  kode: string;
  variant?: number;
  label?: string;
};

function seedNumber(seed: string, salt: number) {
  let total = salt;
  for (let i = 0; i < seed.length; i += 1) total += seed.charCodeAt(i) * (i + 3);
  return total;
}

export default function RoomDrawing({ kode, variant = 0, label }: RoomDrawingProps) {
  const base = seedNumber(kode, variant * 17);
  const width = 200 + (base % 5) * 14;
  const depth = 120 + (base % 4) * 12;
  const originX = 56;
  const originY = 44;
  const doorWidth = 34;
  const windowStart = 30 + (base % 3) * 12;
  const windowWidth = 54;
  const metresX = ((width / 70) * 1).toFixed(1).replace('.', ',');
  const metresY = ((depth / 46) * 1).toFixed(1).replace('.', ',');

  return (
    <svg
      className="room-dwg"
      viewBox="0 0 360 240"
      role="img"
      aria-label={label ?? 'Denah kamar dengan ukuran'}
    >
      <g className="dwg-line">
        <rect x={originX} y={originY} width={width} height={depth} />
      </g>

      <g className="dwg-line">
        <line x1={originX + windowStart} y1={originY} x2={originX + windowStart + windowWidth} y2={originY} />
        <line
          x1={originX + windowStart}
          y1={originY + 6}
          x2={originX + windowStart + windowWidth}
          y2={originY + 6}
          className="dwg-thin"
        />
      </g>

      <g className="dwg-line">
        <line x1={originX + width - doorWidth} y1={originY + depth} x2={originX + width} y2={originY + depth} />
        <path
          className="dwg-thin"
          d={`M${originX + width - doorWidth} ${originY + depth} A${doorWidth} ${doorWidth} 0 0 1 ${originX + width} ${originY + depth - doorWidth}`}
        />
        <line
          className="dwg-thin"
          x1={originX + width}
          y1={originY + depth}
          x2={originX + width}
          y2={originY + depth - doorWidth}
        />
      </g>

      <g className="dwg-line">
        <line x1={originX} y1={originY - 20} x2={originX + width} y2={originY - 20} className="dwg-thin" />
        <line x1={originX} y1={originY - 25} x2={originX} y2={originY - 15} className="dwg-thin" />
        <line x1={originX + width} y1={originY - 25} x2={originX + width} y2={originY - 15} className="dwg-thin" />
        <text x={originX + width / 2} y={originY - 26} textAnchor="middle" className="dwg-text">
          {metresX} m
        </text>
      </g>

      <g className="dwg-line">
        <line x1={originX - 20} y1={originY} x2={originX - 20} y2={originY + depth} className="dwg-thin" />
        <line x1={originX - 25} y1={originY} x2={originX - 15} y2={originY} className="dwg-thin" />
        <line x1={originX - 25} y1={originY + depth} x2={originX - 15} y2={originY + depth} className="dwg-thin" />
        <text
          x={originX - 26}
          y={originY + depth / 2}
          textAnchor="middle"
          className="dwg-text"
          transform={`rotate(-90 ${originX - 26} ${originY + depth / 2})`}
        >
          {metresY} m
        </text>
      </g>

      <g className="dwg-furniture">
        <rect x={originX + 12} y={originY + depth - 54} width={54} height={42} className="dwg-thin" />
        <line x1={originX + 12} y1={originY + depth - 34} x2={originX + 66} y2={originY + depth - 34} className="dwg-thin" />
      </g>
    </svg>
  );
}
