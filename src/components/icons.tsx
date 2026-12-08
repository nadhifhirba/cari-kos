type IconProps = { className?: string };

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function IconStar({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M12 4l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4L4.2 9.7l5.4-.8L12 4Z" />
    </svg>
  );
}

export function IconPin({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M12 21c4-4.2 6-7.3 6-10a6 6 0 1 0-12 0c0 2.7 2 5.8 6 10Z" />
      <circle cx="12" cy="11" r="2.4" />
    </svg>
  );
}

export function IconBed({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M3 18v-7h18v7M3 18h18M3 11V7h8v4" />
      <path d="M6.5 7v4" />
    </svg>
  );
}

export function IconRuler({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M3.5 14.5l11-11 6 6-11 11-6-6Z" />
      <path d="M8 10l1.8 1.8M11 7l1.8 1.8M14 4l1.8 1.8" />
    </svg>
  );
}
