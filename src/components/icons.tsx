type IconProps = { className?: string };

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

export function IconStar({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true" focusable="false">
      <path d="M12 4.5 14 9.6l5.5.5-4.2 3.6 1.3 5.4L12 16.3 7.4 19.1l1.3-5.4L4.5 10l5.5-.5L12 4.5Z" />
    </svg>
  );
}

export function IconPin({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true" focusable="false">
      <path d="M12 21c4-4.2 6-7.3 6-10a6 6 0 1 0-12 0c0 2.7 2 5.8 6 10Z" />
      <circle cx="12" cy="11" r="2.4" />
    </svg>
  );
}

export function IconBed({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true" focusable="false">
      <path d="M3 18v-7h18v7M3 11V7h8v4" />
      <path d="M6.5 7v4" />
    </svg>
  );
}

export function IconArrow({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true" focusable="false">
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}

export function IconClear({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true" focusable="false">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function IconBack({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true" focusable="false">
      <path d="M20 12H5M11 6l-6 6 6 6" />
    </svg>
  );
}

export function IconHeart({ className, filled }: IconProps & { filled?: boolean }) {
  return (
    <svg
      {...base}
      className={className}
      aria-hidden="true"
      focusable="false"
      fill={filled ? 'currentColor' : 'none'}
    >
      <path d="M12 20s-7-4.4-7-9.2A3.9 3.9 0 0 1 12 8.2 3.9 3.9 0 0 1 19 10.8C19 15.6 12 20 12 20Z" />
    </svg>
  );
}

export function IconCheck({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true" focusable="false" strokeWidth={2.25}>
      <path d="M5 12.5 9.5 17 19 7" />
    </svg>
  );
}

export function IconPhone({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true" focusable="false">
      <path d="M6 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6.5 6.5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4 5.7 2 2 0 0 1 6 3.5Z" />
    </svg>
  );
}

export function IconChat({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true" focusable="false">
      <path d="M4 5h16v11H9l-5 4V5Z" />
      <path d="M8 9h8M8 12.5h5" />
    </svg>
  );
}

export function IconPlan({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true" focusable="false">
      <path d="M4 4h16v16H4zM4 12h8M12 4v8M16 20v-5" />
    </svg>
  );
}

export function IconSliders({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true" focusable="false">
      <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="8" cy="17" r="2" />
    </svg>
  );
}

export function DoorSwing({ open }: { open: boolean }) {
  return (
    <svg className="swing" viewBox="0 0 52 52" width="40" height="40" aria-hidden="true" focusable="false">
      <path className="swing-arc" d="M52 0A52 52 0 0 0 0 52" />
      <line className="swing-leaf" data-open={open} x1="52" y1="52" x2="0" y2="52" />
    </svg>
  );
}
