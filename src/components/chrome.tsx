'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { IconHeart, IconPlan, IconSliders } from '@/components/icons';
import { useKosStore } from '@/lib/store';

const links = [
  { href: '/', label: 'Denah', Icon: IconPlan },
  { href: '/filter', label: 'Filter', Icon: IconSliders },
  { href: '/saved', label: 'Simpanan', Icon: IconHeart },
];

export default function Chrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const savedCount = useKosStore((state) => state.saved.length);
  const onDetail = pathname.startsWith('/detail');

  return (
    <>
      <header className="strip" data-home={pathname === '/'}>
        <Link href="/" className="wordmark">
          <svg viewBox="0 0 20 20" width="22" height="22" aria-hidden="true" focusable="false">
            <path d="M3 19V1M17 19V1" />
            <path d="M3 7h9a5 5 0 0 1 5 5" />
          </svg>
          Lorong
        </Link>
        <nav className="dock" aria-label="Halaman utama" data-detail={onDetail}>
          {links.map(({ href, label, Icon }) => {
            const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
            return (
              <Link key={href} href={href} aria-current={active ? 'page' : undefined}>
                <Icon />
                {label}
                {href === '/saved' && savedCount > 0 ? <span className="dock-count num">{savedCount}</span> : null}
              </Link>
            );
          })}
        </nav>
      </header>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}
